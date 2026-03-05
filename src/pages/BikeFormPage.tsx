import { useEffect, useState, useRef, FormEvent } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import type { Bike } from '../lib/types'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/useAuth'
import { uploadPhoto } from '../lib/storage'

const inputClass =
  'border border-border rounded-md px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-accent'

const BikeFormPage = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [loading, setLoading] = useState(!!id)
  const [year, setYear] = useState(new Date().getFullYear())
  const [make, setMake] = useState('')
  const [model, setModel] = useState('')
  const [components, setComponents] = useState('')
  const [serialNumber, setSerialNumber] = useState('')
  const [notes, setNotes] = useState('')
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [existingPhotoUrl, setExistingPhotoUrl] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const isEditing = !!id

  useEffect(() => {
    if (!id) return
    const fetchBike = async () => {
      const { data, error } = await supabase
        .from('bikes')
        .select('*')
        .eq('id', id)
        .single()
      if (error || !data) {
        setLoading(false)
        return
      }
      const bike = data as Bike
      setYear(bike.year)
      setMake(bike.make)
      setModel(bike.model)
      setComponents(bike.components ?? '')
      setSerialNumber(bike.serial_number ?? '')
      setNotes(bike.notes ?? '')
      setExistingPhotoUrl(bike.photo_url)
      setLoading(false)
    }
    fetchBike()
  }, [id])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!user) return
    setSaving(true)

    let photoUrl: string | null = existingPhotoUrl
    if (photoFile) {
      const url = await uploadPhoto(photoFile, 'bikes')
      if (url) photoUrl = url
    }

    const payload = {
      year,
      make: make.trim(),
      model: model.trim(),
      components: components.trim(),
      serial_number: serialNumber.trim(),
      notes: notes.trim() || null,
      photo_url: photoUrl,
    }

    if (isEditing && id) {
      const { error } = await supabase
        .from('bikes')
        .update(payload)
        .eq('id', id)
      setSaving(false)
      if (error) {
        console.error(error)
        return
      }
    } else {
      const { error } = await supabase
        .from('bikes')
        .insert({ ...payload, user_id: user.id })
      setSaving(false)
      if (error) {
        console.error(error)
        return
      }
    }
    navigate('/bikes')
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex justify-center">
        <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        type="button"
        onClick={() => navigate('/bikes')}
        className="text-accent hover:underline mb-4"
      >
        ← Back to Bikes
      </button>
      <h1 className="font-semibold text-2xl text-text-primary">
        {isEditing ? 'Edit Bike' : 'Add Bike'}
      </h1>

      <div className="bg-white border border-border rounded-lg p-6 mt-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">
                Year
              </label>
              <input
                type="number"
                required
                min={1900}
                max={2100}
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">
                Make
              </label>
              <input
                type="text"
                required
                value={make}
                onChange={(e) => setMake(e.target.value)}
                className={inputClass}
                placeholder="e.g. Trek, Specialized"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">
                Model
              </label>
              <input
                type="text"
                required
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">
                Serial Number
              </label>
              <input
                type="text"
                value={serialNumber}
                onChange={(e) => setSerialNumber(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-text-primary mb-1">
              Components
            </label>
            <textarea
              value={components}
              onChange={(e) => setComponents(e.target.value)}
              className={inputClass}
              rows={2}
              placeholder="Drivetrain, brakes, etc."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-primary mb-1">
              Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={inputClass}
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-primary mb-1">
              Photo
            </label>
            {(existingPhotoUrl || photoFile) && (
              <div className="mb-2">
                <img
                  src={
                    photoFile
                      ? URL.createObjectURL(photoFile)
                      : existingPhotoUrl ?? ''
                  }
                  alt="Bike"
                  className="w-20 h-20 object-cover rounded border border-border"
                />
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="text-sm text-accent hover:underline"
            >
              {existingPhotoUrl || photoFile ? 'Change photo' : 'Add photo'}
            </button>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/bikes')}
              className="border border-border text-text-secondary hover:bg-surface px-4 py-2 rounded-md text-sm transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bg-accent text-white hover:bg-accent-hover px-4 py-2 rounded-md text-sm font-medium disabled:opacity-70 transition-colors"
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default BikeFormPage

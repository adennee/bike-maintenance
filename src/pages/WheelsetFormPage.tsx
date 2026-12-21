import { useEffect, useState, useRef, FormEvent } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import type { Bike, Wheelset } from '../lib/types'
import { apiFetch } from '../lib/api'
import { uploadPhoto } from '../lib/storage'

const inputClass =
  'border border-border rounded-md px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-accent'

const RIM_TYPES = ['Tubeless', 'Clincher', 'Tubular'] as const
const WHEEL_TYPES = ['Road', 'Gravel'] as const

const WheelsetFormPage = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [bikes, setBikes] = useState<Bike[]>([])
  const [loading, setLoading] = useState(true)
  const [wheelType, setWheelType] = useState('')
  const [brand, setBrand] = useState('')
  const [model, setModel] = useState('')
  const [rimType, setRimType] = useState('')
  const [serialNumber, setSerialNumber] = useState('')
  const [currentBikeId, setCurrentBikeId] = useState('')
  const [notes, setNotes] = useState('')
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [existingPhotoUrl, setExistingPhotoUrl] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const isEditing = !!id

  useEffect(() => {
    const fetchData = async () => {
      try {
        const bikesData = await apiFetch('/api/bikes')
        setBikes(bikesData ?? [])

        if (!id) return

        const w = await apiFetch(`/api/wheelsets/${id}`) as Wheelset
        setWheelType(w.wheel_type ?? '')
        setBrand(w.brand ?? '')
        setModel(w.model ?? '')
        setRimType(w.rim_type ?? '')
        setSerialNumber(w.serial_number ?? '')
        setCurrentBikeId(w.current_bike_id ?? '')
        setNotes(w.notes ?? '')
        setExistingPhotoUrl(w.photo_url)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [id])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)

    setSaveError(null)
    try {
      const photoUrl = photoFile ? await uploadPhoto(photoFile) : existingPhotoUrl
      const payload = {
        wheel_type: wheelType || null,
        brand: brand.trim() || null,
        model: model.trim() || null,
        rim_type: rimType || null,
        serial_number: serialNumber.trim() || null,
        current_bike_id: currentBikeId || null,
        notes: notes.trim() || null,
        photo_url: photoUrl,
      }

      if (isEditing && id) {
        await apiFetch(`/api/wheelsets/${id}`, { method: 'PUT', body: JSON.stringify(payload) })
      } else {
        await apiFetch('/api/wheelsets', { method: 'POST', body: JSON.stringify(payload) })
      }
      navigate('/wheelsets')
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to save. Try again.')
    } finally {
      setSaving(false)
    }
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
        onClick={() => navigate('/wheelsets')}
        className="text-accent hover:underline mb-4"
      >
        ← Back to Wheelsets
      </button>
      <h1 className="font-semibold text-2xl text-text-primary">
        {isEditing ? 'Edit Wheelset' : 'Add Wheelset'}
      </h1>

      <div className="mt-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-primary mb-1">
              Wheel Type
            </label>
            <select
              required
              value={wheelType}
              onChange={(e) => setWheelType(e.target.value)}
              className={inputClass}
            >
              <option value="">Select wheel type</option>
              {WHEEL_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">
                Brand
              </label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">
                Model
              </label>
              <input
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">
                Rim Type
              </label>
              <select
                value={rimType}
                onChange={(e) => setRimType(e.target.value)}
                className={inputClass}
              >
                <option value="">Select rim type</option>
                {RIM_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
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
              Currently on bike
            </label>
            <select
              value={currentBikeId}
              onChange={(e) => setCurrentBikeId(e.target.value)}
              className={inputClass}
            >
              <option value="">Not assigned to a bike</option>
              {bikes.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.year} {b.make} {b.model}
                </option>
              ))}
            </select>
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
                  alt="Wheelset"
                  className="w-20 h-20 object-cover rounded border border-border"
                />
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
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
          {saveError && <p role="alert" className="text-sm text-danger">{saveError}</p>}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/wheelsets')}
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

export default WheelsetFormPage

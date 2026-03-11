import { useEffect, useState, useRef, FormEvent, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import type { Bike, Wheelset, MaintenanceLog } from '../lib/types'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/useAuth'
import { uploadPhoto } from '../lib/storage'
import MaintenanceTypeSelect from '../components/MaintenanceTypeSelect'

const inputClass =
  'border border-border rounded-md px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-accent'

const MaintenanceFormPage = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const today = new Date().toISOString().slice(0, 10)
  const [bikes, setBikes] = useState<Bike[]>([])
  const [wheelsets, setWheelsets] = useState<Wheelset[]>([])
  const [loading, setLoading] = useState(true)
  const [date, setDate] = useState(today)
  const [bikeId, setBikeId] = useState('')
  const [maintenanceTypes, setMaintenanceTypes] = useState<string[]>([])
  const [description, setDescription] = useState('')
  const [wheelsetId, setWheelsetId] = useState('')
  const [performedBy, setPerformedBy] = useState('')
  const [cost, setCost] = useState('')
  const [materialsUsed, setMaterialsUsed] = useState('')
  const [nextServiceDate, setNextServiceDate] = useState('')
  const [nextServiceNotes, setNextServiceNotes] = useState('')
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [existingPhotoUrl, setExistingPhotoUrl] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const isEditing = !!id

  const wheelsetsForBike = useMemo(() => {
    if (!bikeId) return wheelsets
    const forBike = wheelsets.filter((w) => w.current_bike_id === bikeId)
    return forBike.length > 0 ? forBike : wheelsets
  }, [bikeId, wheelsets])

  useEffect(() => {
    const fetchData = async () => {
      const [bikesRes, wheelsetsRes] = await Promise.all([
        supabase.from('bikes').select('*').order('year', { ascending: false }),
        supabase.from('wheelsets').select('*').order('created_at', { ascending: false }),
      ])
      setBikes((bikesRes.data as Bike[]) ?? [])
      setWheelsets((wheelsetsRes.data as Wheelset[]) ?? [])
      if (!id) {
        setLoading(false)
        return
      }
      const { data: logData, error } = await supabase
        .from('maintenance_logs')
        .select('*')
        .eq('id', id)
        .single()
      if (error || !logData) {
        setLoading(false)
        return
      }
      const log = logData as MaintenanceLog
      setDate(log.date.slice(0, 10))
      setBikeId(log.bike_id)
      setMaintenanceTypes(
        Array.isArray(log.maintenance_type)
          ? log.maintenance_type
          : typeof log.maintenance_type === 'string' && log.maintenance_type
            ? [log.maintenance_type]
            : []
      )
      setDescription(log.description)
      setWheelsetId(log.wheelset_id ?? '')
      setPerformedBy(log.performed_by)
      setCost(log.cost != null ? String(log.cost) : '')
      setMaterialsUsed(log.materials_used ?? '')
      setNextServiceDate(log.next_service_date?.slice(0, 10) ?? '')
      setNextServiceNotes(log.next_service_notes ?? '')
      setExistingPhotoUrl(log.photo_url)
      setLoading(false)
    }
    fetchData()
  }, [id])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!user || maintenanceTypes.length === 0) return
    setSaving(true)

    let photoUrl: string | null = existingPhotoUrl
    if (photoFile) {
      const url = await uploadPhoto(photoFile, 'maintenance')
      if (url) photoUrl = url
    }

    const payload = {
      date,
      bike_id: bikeId,
      maintenance_type: maintenanceTypes,
      description: description.trim(),
      wheelset_id: wheelsetId || null,
      performed_by: performedBy.trim(),
      cost: cost !== '' ? parseFloat(cost) : null,
      materials_used: materialsUsed.trim() || null,
      next_service_date: nextServiceDate || null,
      next_service_notes: nextServiceNotes.trim() || null,
      photo_url: photoUrl,
    }

    if (isEditing && id) {
      const { error } = await supabase
        .from('maintenance_logs')
        .update(payload)
        .eq('id', id)
      setSaving(false)
      if (error) {
        console.error(error)
        return
      }
    } else {
      const { error } = await supabase
        .from('maintenance_logs')
        .insert({ ...payload, user_id: user.id })
      setSaving(false)
      if (error) {
        console.error(error)
        return
      }
    }
    navigate('/')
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
        onClick={() => navigate('/')}
        className="text-accent hover:underline mb-4"
      >
        ← Back to Maintenance Log
      </button>
      <h1 className="font-semibold text-2xl text-text-primary">
        {isEditing ? 'Edit Maintenance Entry' : 'Add Maintenance Entry'}
      </h1>

      <div className="mt-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <section className="space-y-4">
            <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-3">
              What & When
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">
                  Date
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">
                  Bike
                </label>
                <select
                  required
                  value={bikeId}
                  onChange={(e) => {
                    setBikeId(e.target.value)
                    setWheelsetId('')
                  }}
                  className={inputClass}
                >
                  <option value="">Select bike</option>
                  {bikes.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.year} {b.make} {b.model}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">
                Maintenance Type
              </label>
              <MaintenanceTypeSelect
                selected={maintenanceTypes}
                onChange={setMaintenanceTypes}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">
                Description
              </label>
              <textarea
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className={inputClass}
                rows={3}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">
                Wheelset
              </label>
              <select
                value={wheelsetId}
                onChange={(e) => setWheelsetId(e.target.value)}
                className={inputClass}
              >
                <option value="">No wheelset / not applicable</option>
                {wheelsetsForBike.map((w) => (
                  <option key={w.id} value={w.id}>
                    {[w.wheel_type, w.brand, w.model].filter(Boolean).join(' · ') || 'Unnamed wheelset'}
                  </option>
                ))}
              </select>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-3">
              Who & Cost
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">
                  Performed by
                </label>
                <input
                  type="text"
                  required
                  value={performedBy}
                  onChange={(e) => setPerformedBy(e.target.value)}
                  className={inputClass}
                  placeholder="e.g. Self, Local Bike Shop"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">
                  Cost
                </label>
                <input
                  type="number"
                  step="0.01"
                  min={0}
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                  className={inputClass}
                  placeholder="0.00"
                />
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-3">
              Follow-up
            </h2>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">
                Materials used
              </label>
              <textarea
                value={materialsUsed}
                onChange={(e) => setMaterialsUsed(e.target.value)}
                className={inputClass}
                rows={2}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">
                  Next service date
                </label>
                <input
                  type="date"
                  value={nextServiceDate}
                  onChange={(e) => setNextServiceDate(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">
                  Next service notes
                </label>
                <input
                  type="text"
                  value={nextServiceNotes}
                  onChange={(e) => setNextServiceNotes(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-3">
              Photo
            </h2>
            {(existingPhotoUrl || photoFile) && (
              <div className="mb-2">
                <img
                  src={
                    photoFile
                      ? URL.createObjectURL(photoFile)
                      : existingPhotoUrl ?? ''
                  }
                  alt="Maintenance"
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
          </section>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/')}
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

export default MaintenanceFormPage

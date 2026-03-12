import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import type { MaintenanceLog, Bike, Wheelset } from '../lib/types'
import { supabase } from '../lib/supabase'
import ConfirmDialog from '../components/ConfirmDialog'

function formatDetailDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

const MaintenanceDetailPage = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [log, setLog] = useState<MaintenanceLog | null>(null)
  const [bike, setBike] = useState<Bike | null>(null)
  const [wheelset, setWheelset] = useState<Wheelset | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  useEffect(() => {
    if (!id) {
      setNotFound(true)
      setLoading(false)
      return
    }
    const fetchData = async () => {
      const { data: logData, error: logError } = await supabase
        .from('maintenance_logs')
        .select('*')
        .eq('id', id)
        .single()

      if (logError || !logData) {
        setNotFound(true)
        setLoading(false)
        return
      }
      setLog(logData as MaintenanceLog)

      const { data: bikeData } = await supabase
        .from('bikes')
        .select('*')
        .eq('id', (logData as MaintenanceLog).bike_id)
        .single()
      setBike(bikeData as Bike | null)

      const wheelsetId = (logData as MaintenanceLog).wheelset_id
      if (wheelsetId) {
        const { data: wheelsetData } = await supabase
          .from('wheelsets')
          .select('*')
          .eq('id', wheelsetId)
          .single()
        setWheelset(wheelsetData as Wheelset | null)
      }
      setLoading(false)
    }
    fetchData()
  }, [id])

  const handleDeleteConfirm = async () => {
    if (!id) return
    const { error } = await supabase
      .from('maintenance_logs')
      .delete()
      .eq('id', id)
    if (error) {
      console.error(error)
      return
    }
    setShowDeleteConfirm(false)
    navigate('/', { replace: true })
  }

  const bikeName = bike
    ? `${bike.year} ${bike.make} ${bike.model}`
    : 'Unknown bike'

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (notFound || !log) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <p className="text-text-primary mb-4">Entry not found</p>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="text-accent hover:underline"
        >
          ← Back
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="text-accent hover:underline mb-6"
      >
        ← Back to log
      </button>

      <h1 className="text-2xl font-semibold text-text-primary">
        {Array.isArray(log.maintenance_type)
          ? log.maintenance_type.join(', ')
          : log.maintenance_type}
      </h1>
      <p className="text-text-secondary mt-1">{formatDetailDate(log.date)}</p>

      <div className="space-y-4 mt-6">
        {(() => {
          const types = Array.isArray(log.maintenance_type)
            ? log.maintenance_type
            : typeof log.maintenance_type === 'string' && log.maintenance_type
              ? [log.maintenance_type]
              : []
          return types.length > 0 ? (
            <div>
              <p className="text-sm font-medium text-text-secondary mb-2">Types</p>
              <div className="flex flex-wrap gap-2">
                {types.map((type) => (
                  <span
                    key={type}
                    className="text-xs bg-surface border border-border rounded-full px-2 py-0.5"
                  >
                    {type}
                  </span>
                ))}
              </div>
            </div>
          ) : null
        })()}
        <div>
          <p className="text-sm font-medium text-text-secondary">Description</p>
          <p className="text-text-primary">{log.description}</p>
        </div>
        <div>
          <p className="text-sm font-medium text-text-secondary">Bike</p>
          <p className="text-text-primary">{bikeName}</p>
        </div>
        {(log.wheelset_id || wheelset) && (
          <div>
            <p className="text-sm font-medium text-text-secondary">Wheelset</p>
            <p className="text-text-primary">
              {wheelset
                ? [wheelset.wheel_type, wheelset.brand, wheelset.model]
                    .filter(Boolean)
                    .join(' · ') || '—'
                : '—'}
            </p>
          </div>
        )}
        <div>
          <p className="text-sm font-medium text-text-secondary">Performed by</p>
          <p className="text-text-primary">{log.performed_by}</p>
        </div>
        <div>
          <p className="text-sm font-medium text-text-secondary">Cost</p>
          <p className="text-text-primary">
            {log.cost != null ? `$${log.cost.toFixed(2)}` : '—'}
          </p>
        </div>
        {log.materials_used && (
          <div>
            <p className="text-sm font-medium text-text-secondary">
              Materials used
            </p>
            <p className="text-text-primary">{log.materials_used}</p>
          </div>
        )}
        {log.next_service_date && (
          <div>
            <p className="text-sm font-medium text-text-secondary">
              Next service date
            </p>
            <p className="text-text-primary">
              {formatDetailDate(log.next_service_date)}
            </p>
          </div>
        )}
        {log.next_service_notes && (
          <div>
            <p className="text-sm font-medium text-text-secondary">
              Next service notes
            </p>
            <p className="text-text-primary">{log.next_service_notes}</p>
          </div>
        )}
      </div>

      {log.photo_url && (
        <div className="mt-6">
          <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-3">
            Service Invoice
          </h2>
          <img
            src={log.photo_url}
            alt="Service invoice"
            className="w-full rounded-lg max-h-80 object-cover"
          />
        </div>
      )}

      <div className="flex gap-2 mt-6">
        <button
          type="button"
          onClick={() => navigate(`/maintenance/${log.id}/edit`)}
          className="border border-border text-text-primary hover:bg-surface px-4 py-2 rounded-md text-sm transition-colors"
        >
          Edit
        </button>
        <button
          type="button"
          onClick={() => setShowDeleteConfirm(true)}
          className="border border-danger text-danger hover:bg-red-50 px-4 py-2 rounded-md text-sm transition-colors"
        >
          Delete
        </button>
      </div>

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Delete entry?"
        message="This will permanently delete this maintenance record."
        confirmLabel="Delete"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setShowDeleteConfirm(false)}
      />
    </div>
  )
}

export default MaintenanceDetailPage

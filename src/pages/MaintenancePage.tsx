import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Wrench } from 'lucide-react'
import type { Bike, Wheelset, MaintenanceLog } from '../lib/types'
import { supabase } from '../lib/supabase'
import MaintenanceListItem from '../components/MaintenanceListItem'
import ConfirmDialog from '../components/ConfirmDialog'

function getBikeName(bikeId: string, bikes: Bike[]): string {
  const bike = bikes.find((b) => b.id === bikeId)
  if (!bike) return 'Unknown bike'
  return `${bike.year} ${bike.make} ${bike.model}`
}

function getWheelsetLabel(
  wheelsetId: string | null,
  wheelsets: Wheelset[]
): string | null {
  if (!wheelsetId) return null
  const w = wheelsets.find((ws) => ws.id === wheelsetId)
  if (!w) return null
  const label = [w.wheel_type, w.brand, w.model].filter(Boolean).join(' · ')
  return label || 'Unnamed wheelset'
}

const MaintenancePage = () => {
  const navigate = useNavigate()
  const [logs, setLogs] = useState<MaintenanceLog[]>([])
  const [bikes, setBikes] = useState<Bike[]>([])
  const [wheelsets, setWheelsets] = useState<Wheelset[]>([])
  const [loading, setLoading] = useState(true)
  const [deletingLog, setDeletingLog] = useState<MaintenanceLog | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      const [logsRes, bikesRes, wheelsetsRes] = await Promise.all([
        supabase
          .from('maintenance_logs')
          .select('*')
          .order('date', { ascending: false })
          .order('created_at', { ascending: false }),
        supabase.from('bikes').select('*').order('year', { ascending: false }),
        supabase.from('wheelsets').select('*').order('created_at', { ascending: false }),
      ])

      if (logsRes.error) console.error(logsRes.error)
      else setLogs(logsRes.data ?? [])
      if (bikesRes.error) console.error(bikesRes.error)
      else setBikes(bikesRes.data ?? [])
      if (wheelsetsRes.error) console.error(wheelsetsRes.error)
      else setWheelsets(wheelsetsRes.data ?? [])
      setLoading(false)
    }
    fetchData()
  }, [])

  const handleDeleteConfirm = async () => {
    if (!deletingLog) return
    const { error } = await supabase
      .from('maintenance_logs')
      .delete()
      .eq('id', deletingLog.id)
    if (error) {
      console.error(error)
      return
    }
    setLogs((prev) => prev.filter((l) => l.id !== deletingLog.id))
    setDeletingLog(null)
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-semibold text-text-primary">
          Maintenance Log
        </h1>
        <button
          type="button"
          onClick={() => navigate('/maintenance/new')}
          className="flex items-center gap-2 bg-accent text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-accent-hover transition-colors"
        >
          <Plus size={18} />
          Add Entry
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      ) : logs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Wrench className="w-16 h-16 text-border mb-4" />
          <h2 className="text-lg font-medium text-text-primary mb-1">
            No maintenance entries yet
          </h2>
          <p className="text-text-secondary text-sm mb-6 max-w-sm">
            Start tracking your bike maintenance
          </p>
          <button
            type="button"
            onClick={() => navigate('/maintenance/new')}
            className="flex items-center gap-2 bg-accent text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-accent-hover transition-colors"
          >
            <Plus size={18} />
            Add Entry
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {logs.map((log) => (
            <MaintenanceListItem
              key={log.id}
              log={log}
              bikeName={getBikeName(log.bike_id, bikes)}
              wheelsetName={getWheelsetLabel(log.wheelset_id, wheelsets)}
              onClick={() => navigate(`/maintenance/${log.id}`)}
              onEdit={() => navigate(`/maintenance/${log.id}/edit`)}
              onDelete={() => setDeletingLog(log)}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={!!deletingLog}
        title="Delete entry?"
        message="This will permanently delete this maintenance record."
        confirmLabel="Delete"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeletingLog(null)}
      />
    </div>
  )
}

export default MaintenancePage

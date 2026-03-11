import { useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Wrench, Pencil, Trash2, Search, ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react'
import type { Bike, Wheelset, MaintenanceLog } from '../lib/types'
import { supabase } from '../lib/supabase'
import ConfirmDialog from '../components/ConfirmDialog'

type SortField = 'date' | 'type'
type SortDir = 'asc' | 'desc'

function formatListDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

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
  const [searchQuery, setSearchQuery] = useState('')
  const [sortField, setSortField] = useState<SortField>('date')
  const [sortDir, setSortDir] = useState<SortDir>('desc')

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

  function handleSortClick(field: SortField) {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortDir('desc')
    }
  }

  const filteredLogs = useMemo(() => {
    let result = [...logs]

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter((log) => {
        const types = Array.isArray(log.maintenance_type)
          ? log.maintenance_type
          : log.maintenance_type
            ? [log.maintenance_type]
            : []
        return (
          log.description.toLowerCase().includes(q) ||
          types.some((t) => t.toLowerCase().includes(q)) ||
          getBikeName(log.bike_id, bikes).toLowerCase().includes(q) ||
          log.performed_by.toLowerCase().includes(q)
        )
      })
    }

    return result.sort((a, b) => {
      let cmp = 0
      if (sortField === 'date') {
        cmp = a.date.localeCompare(b.date)
      } else {
        const aType = (Array.isArray(a.maintenance_type) ? a.maintenance_type[0] : a.maintenance_type) ?? ''
        const bType = (Array.isArray(b.maintenance_type) ? b.maintenance_type[0] : b.maintenance_type) ?? ''
        cmp = aType.localeCompare(bType)
      }
      return sortDir === 'asc' ? cmp : -cmp
    })
  }, [logs, bikes, searchQuery, sortField, sortDir])

  function SortIcon({ field }: { field: SortField }) {
    if (sortField !== field) return <ChevronsUpDown size={14} className="inline ml-1 text-border" />
    return sortDir === 'asc'
      ? <ChevronUp size={14} className="inline ml-1" />
      : <ChevronDown size={14} className="inline ml-1" />
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
        <>
          <div className="relative mb-6">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search description, type, bike…"
              className="w-full pl-9 pr-3 py-2 text-sm border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="pb-3 pr-4 font-medium text-text-secondary whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleSortClick('date')}
                      className="hover:text-text-primary transition-colors"
                    >
                      Date <SortIcon field="date" />
                    </button>
                  </th>
                  <th className="pb-3 pr-4 font-medium text-text-secondary hidden sm:table-cell whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleSortClick('type')}
                      className="hover:text-text-primary transition-colors"
                    >
                      Type <SortIcon field="type" />
                    </button>
                  </th>
                  <th className="pb-3 pr-4 font-medium text-text-secondary">Description</th>
                  <th className="pb-3 pr-4 font-medium text-text-secondary hidden sm:table-cell whitespace-nowrap">Bike</th>
                  <th className="pb-3 pr-4 font-medium text-text-secondary hidden md:table-cell whitespace-nowrap">Wheelset</th>
                  <th className="pb-3 pr-4 font-medium text-text-secondary hidden md:table-cell whitespace-nowrap">Cost</th>
                  <th className="pb-3 font-medium text-text-secondary text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-text-secondary">
                      No entries match your search.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => {
                    const types = Array.isArray(log.maintenance_type)
                      ? log.maintenance_type
                      : typeof log.maintenance_type === 'string' && log.maintenance_type
                        ? [log.maintenance_type]
                        : []
                    const wheelsetName = getWheelsetLabel(log.wheelset_id, wheelsets)
                    const bikeName = getBikeName(log.bike_id, bikes)
                    return (
                      <tr
                        key={log.id}
                        className="border-b border-border cursor-pointer hover:bg-surface transition-colors"
                        onClick={() => navigate(`/maintenance/${log.id}`)}
                      >
                        <td className="py-3 pr-4 text-text-secondary whitespace-nowrap align-top">
                          {formatListDate(log.date)}
                        </td>
                        <td className="py-3 pr-4 text-text-primary hidden sm:table-cell align-top">
                          {types.join(', ') || '—'}
                        </td>
                        <td className="py-3 pr-4 text-text-primary align-top">
                          <div>{log.description}</div>
                          <div className="text-xs text-text-secondary mt-0.5 sm:hidden">
                            {bikeName}
                            {wheelsetName ? ` · ${wheelsetName}` : ''}
                          </div>
                        </td>
                        <td className="py-3 pr-4 text-text-secondary hidden sm:table-cell align-top">
                          {bikeName}
                        </td>
                        <td className="py-3 pr-4 text-text-secondary hidden md:table-cell align-top">
                          {wheelsetName ?? '—'}
                        </td>
                        <td className="py-3 pr-4 text-text-secondary hidden md:table-cell align-top whitespace-nowrap">
                          {log.cost != null ? `$${log.cost.toFixed(2)}` : '—'}
                        </td>
                        <td
                          className="py-3 text-right align-top"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex justify-end gap-1">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                navigate(`/maintenance/${log.id}/edit`)
                              }}
                              className="p-1.5 text-text-secondary hover:text-accent transition-colors rounded"
                              aria-label="Edit"
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                setDeletingLog(log)
                              }}
                              className="p-1.5 text-text-secondary hover:text-danger transition-colors rounded"
                              aria-label="Delete"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </>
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

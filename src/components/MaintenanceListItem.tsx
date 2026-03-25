import React from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import type { MaintenanceLog } from '../lib/types'

interface MaintenanceListItemProps {
  log: MaintenanceLog
  bikeName: string
  wheelsetName: string | null
  onClick: () => void
  onEdit: () => void
  onDelete: () => void
}

function formatListDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function borderClass(types: string[]): string {
  const t = (types[0] ?? '').toLowerCase()
  if (t.includes('sealant')) return 'border-l-4 border-l-blue-400'
  if (t.includes('tire')) return 'border-l-4 border-l-green-400'
  if (t.includes('brake')) return 'border-l-4 border-l-orange-400'
  return 'border-l-4 border-l-border'
}

const MaintenanceListItem: React.FC<MaintenanceListItemProps> = ({
  log,
  bikeName,
  wheelsetName,
  onClick,
  onEdit,
  onDelete,
}) => {
  const types = Array.isArray(log.maintenance_type)
    ? log.maintenance_type
    : typeof log.maintenance_type === 'string' && log.maintenance_type
      ? [log.maintenance_type]
      : []
  return (
    <div
      className={`bg-white border border-border rounded-lg p-4 hover:shadow-sm transition-shadow cursor-pointer ${borderClass(
        types
      )}`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onClick()
        }
      }}
    >
      <div className="flex justify-between items-start gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex justify-between items-center gap-2 mb-1">
            <span className="text-sm text-text-secondary shrink-0">
              {formatListDate(log.date)}
            </span>
            {types.length > 0 && (
              <span className="shrink-0 flex items-center gap-1">
                <span className="text-xs bg-surface border border-border rounded-full px-2 py-0.5 text-text-secondary">
                  {types[0]}
                </span>
                {types.length > 1 && (
                  <span className="text-xs text-text-secondary">
                    +{types.length - 1} more
                  </span>
                )}
              </span>
            )}
          </div>
          <p className="font-medium text-text-primary mb-1">{log.description}</p>
          <p className="text-sm text-text-secondary">
            {bikeName} · {log.performed_by}
            {wheelsetName ? ` · ${wheelsetName}` : ''}
          </p>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            {log.cost != null && Number(log.cost) > 0 && (
              <span className="text-sm text-text-secondary">
                ${Number(log.cost).toFixed(2)}
              </span>
            )}
            {log.next_service_date && (
              <span className="text-sm text-text-secondary ml-auto">
                Next: {formatListDate(log.next_service_date)}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              onEdit()
            }}
            className="p-1.5 text-text-secondary hover:text-accent transition-colors rounded"
            aria-label="Edit"
          >
            <Pencil size={16} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              onDelete()
            }}
            className="p-1.5 text-text-secondary hover:text-danger transition-colors rounded"
            aria-label="Delete"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}

export default MaintenanceListItem

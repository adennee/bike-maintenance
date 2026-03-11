import React from 'react'
import { Circle, Pencil, Trash2 } from 'lucide-react'
import type { Wheelset } from '../lib/types'

interface WheelsetCardProps {
  wheelset: Wheelset
  bikeName: string | null
  onEdit: () => void
  onDelete: () => void
}

const WheelsetCard: React.FC<WheelsetCardProps> = ({
  wheelset,
  bikeName,
  onEdit,
  onDelete,
}) => {
  const label = [wheelset.wheel_type, wheelset.brand, wheelset.model]
    .filter(Boolean)
    .join(' · ')

  return (
    <div className="bg-white border border-border rounded-lg overflow-hidden shadow-sm">
      <div className="h-40 sm:h-48 bg-surface flex items-center justify-center">
        {wheelset.photo_url ? (
          <img
            src={wheelset.photo_url}
            alt={label || 'Wheelset'}
            className="w-full h-full object-cover"
          />
        ) : (
          <Circle className="w-12 h-12 text-border" />
        )}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-text-primary">
          {label || 'Unnamed wheelset'}
        </h3>
        {wheelset.serial_number && (
          <p className="text-xs text-text-secondary mt-0.5">
            S/N: {wheelset.serial_number}
          </p>
        )}
        {wheelset.rim_type && (
          <span className="inline-block text-xs bg-surface border border-border rounded-full px-2 py-0.5 text-text-secondary mt-1">
            {wheelset.rim_type}
          </span>
        )}
        {bikeName ? (
          <p className="text-sm text-text-secondary mt-1">On: {bikeName}</p>
        ) : (
          <p className="text-xs text-text-secondary italic mt-1">Not assigned</p>
        )}
        {wheelset.notes && (
          <p className="text-sm text-text-secondary mt-1 line-clamp-2">
            {wheelset.notes}
          </p>
        )}
      </div>
      <div className="p-4 pt-0 flex gap-2 justify-end">
        <button
          type="button"
          onClick={onEdit}
          className="flex items-center gap-1 text-sm text-text-secondary hover:text-accent transition-colors"
          aria-label="Edit wheelset"
        >
          <Pencil size={16} />
          Edit
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="flex items-center gap-1 text-sm text-text-secondary hover:text-danger transition-colors"
          aria-label="Delete wheelset"
        >
          <Trash2 size={16} />
          Delete
        </button>
      </div>
    </div>
  )
}

export default WheelsetCard

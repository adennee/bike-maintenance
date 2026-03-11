import React from 'react'
import { Bike, Pencil, Trash2 } from 'lucide-react'
import type { Bike as BikeType } from '../lib/types'

interface BikeCardProps {
  bike: BikeType
  onEdit: () => void
  onDelete: () => void
}

const BikeCard: React.FC<BikeCardProps> = ({ bike, onEdit, onDelete }) => {
  return (
    <div className="bg-white border border-border rounded-lg overflow-hidden shadow-sm">
      <div className="h-40 sm:h-48 bg-surface flex items-center justify-center">
        {bike.photo_url ? (
          <img
            src={bike.photo_url}
            alt={`${bike.year} ${bike.make} ${bike.model}`}
            className="w-full h-full object-cover"
          />
        ) : (
          <Bike className="w-12 h-12 text-border" />
        )}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-text-primary">
          {bike.year} {bike.make} {bike.model}
        </h3>
        {bike.serial_number && (
          <p className="text-xs text-text-secondary mt-0.5">{bike.serial_number}</p>
        )}
        {bike.components && (
          <p className="text-sm text-text-secondary mt-1 line-clamp-2">{bike.components}</p>
        )}
      </div>
      <div className="p-4 pt-0 flex gap-2 justify-end">
        <button
          type="button"
          onClick={onEdit}
          className="flex items-center gap-1 text-sm text-text-secondary hover:text-accent transition-colors"
          aria-label="Edit bike"
        >
          <Pencil size={16} />
          Edit
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="flex items-center gap-1 text-sm text-text-secondary hover:text-danger transition-colors"
          aria-label="Delete bike"
        >
          <Trash2 size={16} />
          Delete
        </button>
      </div>
    </div>
  )
}

export default BikeCard

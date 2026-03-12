import React, { useState } from 'react'

const PREDEFINED_OPTIONS = [
  'Add Tire Sealant',
  'Tire Repair',
  'Tire Replacement',
  'Brake Caliper Replacement',
  'Brake Repair',
  'Hydraulic Bleed',
  'Chain Replacement',
  'Cassette Replacement',
  'Chain Waxing',
  'Wheel Truing',
  'Wheel Lubrication',
  'General Service',
  'Derailleur Adjustment (Front)',
  'Derailleur Adjustment (Back)',
  'Wash and Detail',
  'Apply Ceramic Coat',
  'Bar Tape Replacement',
]

const STORAGE_KEY = 'maintenance-custom-types'

interface MaintenanceTypeSelectProps {
  selected: string[]
  onChange: (selected: string[]) => void
}

const MaintenanceTypeSelect: React.FC<MaintenanceTypeSelectProps> = ({
  selected,
  onChange,
}) => {
  const [customOptions, setCustomOptions] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      return stored ? (JSON.parse(stored) as string[]) : []
    } catch {
      return []
    }
  })
  const [newOption, setNewOption] = useState('')

  const allOptions = [...PREDEFINED_OPTIONS, ...customOptions].sort((a, b) =>
    a.localeCompare(b)
  )

  const toggle = (option: string) => {
    if (selected.includes(option)) {
      onChange(selected.filter((s) => s !== option))
    } else {
      onChange([...selected, option])
    }
  }

  const addCustom = () => {
    const trimmed = newOption.trim()
    if (!trimmed) return
    if (allOptions.map((o) => o.toLowerCase()).includes(trimmed.toLowerCase())) {
      setNewOption('')
      return
    }
    const updated = [...customOptions, trimmed]
    setCustomOptions(updated)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
    onChange([...selected, trimmed])
    setNewOption('')
  }

  return (
    <div>
      {selected.length > 0 && (
        <p className="text-sm text-text-secondary mb-2">
          {selected.length} selected
        </p>
      )}
      <div className="max-h-64 overflow-y-auto border border-border rounded-md p-2">
        {allOptions.map((option) => (
          <label
            key={option}
            className="flex items-center py-1.5 cursor-pointer rounded hover:bg-surface"
          >
            <input
              type="checkbox"
              checked={selected.includes(option)}
              onChange={() => toggle(option)}
              className="rounded border-border"
            />
            <span className="text-sm text-text-primary ml-2">{option}</span>
          </label>
        ))}
      </div>
      <div className="flex items-center gap-2 mt-2">
        <input
          type="text"
          value={newOption}
          onChange={(e) => setNewOption(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCustom())}
          placeholder="Add custom type..."
          className="text-sm border border-border rounded px-2 py-1 flex-1 focus:outline-none focus:ring-2 focus:ring-accent"
        />
        <button
          type="button"
          onClick={addCustom}
          className="text-sm bg-surface border border-border rounded px-3 py-1 hover:bg-border transition-colors"
        >
          Add
        </button>
      </div>
    </div>
  )
}

export default MaintenanceTypeSelect

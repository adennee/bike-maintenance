export interface Bike {
  id: string
  user_id: string
  year: number
  make: string
  model: string
  components: string
  serial_number: string
  photo_url: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface Wheelset {
  id: string
  user_id: string
  serial_number: string | null
  wheel_type: string | null
  brand: string | null
  model: string | null
  rim_type: string | null
  current_bike_id: string | null
  notes: string | null
  photo_url: string | null
  created_at: string
  updated_at: string
}

export interface MaintenanceLog {
  id: string
  user_id: string
  date: string
  description: string
  maintenance_type: string[]
  bike_id: string
  wheelset_id: string | null
  performed_by: string
  cost: number | null
  materials_used: string | null
  next_service_date: string | null
  next_service_notes: string | null
  photo_url: string | null
  created_at: string
  updated_at: string
}

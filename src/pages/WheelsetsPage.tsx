import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Circle } from 'lucide-react'
import type { Bike, Wheelset } from '../lib/types'
import { supabase } from '../lib/supabase'
import WheelsetCard from '../components/WheelsetCard'
import ConfirmDialog from '../components/ConfirmDialog'

function getBikeName(bikeId: string | null, bikes: Bike[]): string | null {
  if (!bikeId) return null
  const bike = bikes.find((b) => b.id === bikeId)
  if (!bike) return null
  return `${bike.year} ${bike.make} ${bike.model}`
}

function getWheelsetLabel(
  id: string | null,
  wheelsets: Wheelset[]
): string | null {
  if (!id) return null
  const w = wheelsets.find((ws) => ws.id === id)
  if (!w) return null
  const label = [w.wheel_type, w.brand, w.model].filter(Boolean).join(' · ')
  return label || 'Unnamed wheelset'
}

const WheelsetsPage = () => {
  const navigate = useNavigate()
  const [wheelsets, setWheelsets] = useState<Wheelset[]>([])
  const [bikes, setBikes] = useState<Bike[]>([])
  const [loading, setLoading] = useState(true)
  const [deletingWheelset, setDeletingWheelset] = useState<Wheelset | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      const [wheelsetsRes, bikesRes] = await Promise.all([
        supabase
          .from('wheelsets')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase.from('bikes').select('*').order('year', { ascending: false }),
      ])

      if (wheelsetsRes.error) {
        console.error(wheelsetsRes.error)
      } else {
        setWheelsets(wheelsetsRes.data ?? [])
      }
      if (bikesRes.error) {
        console.error(bikesRes.error)
      } else {
        setBikes(bikesRes.data ?? [])
      }
      setLoading(false)
    }
    fetchData()
  }, [])

  const handleDeleteConfirm = async () => {
    if (!deletingWheelset) return
    const { error } = await supabase
      .from('wheelsets')
      .delete()
      .eq('id', deletingWheelset.id)
    if (error) {
      console.error(error)
      return
    }
    setWheelsets((prev) => prev.filter((w) => w.id !== deletingWheelset.id))
    setDeletingWheelset(null)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-semibold text-text-primary">
          My Wheelsets
        </h1>
        <button
          type="button"
          onClick={() => navigate('/wheelsets/new')}
          className="flex items-center gap-2 bg-accent text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-accent-hover transition-colors"
        >
          <Plus size={18} />
          Add Wheelset
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      ) : wheelsets.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Circle className="w-16 h-16 text-border mb-4" />
          <h2 className="text-lg font-medium text-text-primary mb-1">
            No wheelsets yet
          </h2>
          <p className="text-text-secondary text-sm mb-6 max-w-sm">
            Add your first wheelset to get started
          </p>
          <button
            type="button"
            onClick={() => navigate('/wheelsets/new')}
            className="flex items-center gap-2 bg-accent text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-accent-hover transition-colors"
          >
            <Plus size={18} />
            Add Wheelset
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wheelsets.map((wheelset) => (
            <WheelsetCard
              key={wheelset.id}
              wheelset={wheelset}
              bikeName={getBikeName(wheelset.current_bike_id, bikes)}
              onEdit={() => navigate(`/wheelsets/${wheelset.id}/edit`)}
              onDelete={() => setDeletingWheelset(wheelset)}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={!!deletingWheelset}
        title="Delete wheelset"
        message={`Are you sure you want to delete ${deletingWheelset ? getWheelsetLabel(deletingWheelset.id, [deletingWheelset]) : ''}?`}
        confirmLabel="Delete"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeletingWheelset(null)}
      />
    </div>
  )
}

export default WheelsetsPage

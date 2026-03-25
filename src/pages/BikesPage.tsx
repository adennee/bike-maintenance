import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Bike as BikeIcon } from 'lucide-react'
import type { Bike } from '../lib/types'
import { apiFetch } from '../lib/api'
import { useToast } from '../lib/ToastContext'
import BikeCard from '../components/BikeCard'
import ConfirmDialog from '../components/ConfirmDialog'

const BikesPage = () => {
  const navigate = useNavigate()
  const { showError } = useToast()
  const [bikes, setBikes] = useState<Bike[]>([])
  const [loading, setLoading] = useState(true)
  const [deletingBike, setDeletingBike] = useState<Bike | null>(null)

  useEffect(() => {
    const fetchBikes = async () => {
      try {
        const data = await apiFetch('/api/bikes')
        setBikes(data ?? [])
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchBikes()
  }, [])

  const handleDeleteConfirm = async () => {
    if (!deletingBike) return
    try {
      await apiFetch(`/api/bikes/${deletingBike.id}`, { method: 'DELETE' })
      setBikes((prev) => prev.filter((b) => b.id !== deletingBike.id))
      setDeletingBike(null)
    } catch (err) {
      console.error(err)
      showError('Could not delete this bike. Try again.')
      setDeletingBike(null)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-semibold text-text-primary">My Bikes</h1>
        <button
          type="button"
          onClick={() => navigate('/bikes/new')}
          className="flex items-center gap-2 bg-accent text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-accent-hover transition-colors"
        >
          <Plus size={18} />
          Add Bike
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      ) : bikes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <BikeIcon className="w-16 h-16 text-border mb-4" />
          <h2 className="text-lg font-medium text-text-primary mb-1">No bikes yet</h2>
          <p className="text-text-secondary text-sm mb-6 max-w-sm">
            Add your first bike to get started
          </p>
          <button
            type="button"
            onClick={() => navigate('/bikes/new')}
            className="flex items-center gap-2 bg-accent text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-accent-hover transition-colors"
          >
            <Plus size={18} />
            Add Bike
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {bikes.map((bike) => (
            <BikeCard
              key={bike.id}
              bike={bike}
              onEdit={() => navigate(`/bikes/${bike.id}/edit`)}
              onDelete={() => setDeletingBike(bike)}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={!!deletingBike}
        title="Delete bike"
        message={`Are you sure you want to delete ${deletingBike?.year} ${deletingBike?.make} ${deletingBike?.model}?`}
        confirmLabel="Delete"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeletingBike(null)}
      />
    </div>
  )
}

export default BikesPage

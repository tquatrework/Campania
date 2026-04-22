import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Trash2, MapPin, ChevronDown } from 'lucide-react'
import toast from 'react-hot-toast'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { actionsApi } from '../api/actions'
import ActionForm from '../components/Actions/ActionForm'
import { ACTION_LABELS, ACTION_ICONS, ACTION_COLORS, ActionType } from '../types'
import { useAuthStore } from '../store/authStore'

export default function Actions() {
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState<ActionType | undefined>()
  const queryClient = useQueryClient()
  const { user, refreshUser } = useAuthStore()

  const { data: actions = [], isLoading } = useQuery({
    queryKey: ['actions', filter],
    queryFn: () => actionsApi.list({ action_type: filter, user_id: user?.id }),
  })

  const deleteMutation = useMutation({
    mutationFn: actionsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['actions'] })
      queryClient.invalidateQueries({ queryKey: ['stats'] })
      queryClient.invalidateQueries({ queryKey: ['my-actions'] })
      toast.success('Action supprimée')
    },
  })

  const handleSuccess = () => {
    setShowForm(false)
    queryClient.invalidateQueries({ queryKey: ['actions'] })
    queryClient.invalidateQueries({ queryKey: ['stats'] })
    queryClient.invalidateQueries({ queryKey: ['my-actions'] })
    queryClient.invalidateQueries({ queryKey: ['my-badges'] })
    queryClient.invalidateQueries({ queryKey: ['leaderboard'] })
    refreshUser()
  }

  const actionTypes: ActionType[] = ['affichage', 'boitage', 'marche', 'reunion', 'social', 'autre']

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Actions</h1>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-primary-700 transition-colors"
        >
          <Plus size={18} />
          {showForm ? 'Fermer' : 'Nouvelle action'}
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="font-bold text-gray-800 text-lg mb-5">Enregistrer une action</h2>
          <ActionForm onSuccess={handleSuccess} />
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setFilter(undefined)}
          className={`px-3 py-1.5 rounded-full text-sm font-medium border-2 transition-all
            ${!filter ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-gray-700 border-gray-200 hover:border-gray-300'}`}
        >
          Tout
        </button>
        {actionTypes.map((type) => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border-2 transition-all`}
            style={
              filter === type
                ? { background: ACTION_COLORS[type], color: '#fff', borderColor: ACTION_COLORS[type] }
                : { background: '#fff', color: '#374151', borderColor: '#e5e7eb' }
            }
          >
            {ACTION_ICONS[type]} {ACTION_LABELS[type]}
          </button>
        ))}
      </div>

      {/* List */}
      {isLoading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-20 bg-gray-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : actions.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-5xl mb-3">📋</p>
          <p className="font-medium">Aucune action</p>
          <button onClick={() => setShowForm(true)} className="mt-3 text-sm text-primary-600 font-medium hover:underline">
            Enregistrer ma première action →
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {actions.map((action) => {
            const isOwn = action.user_id === user?.id
            return (
              <div key={action.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
                <div className="flex gap-4 p-4">
                  {action.photo_url && (
                    <img
                      src={action.photo_url}
                      alt="action"
                      className="w-20 h-20 object-cover rounded-xl flex-shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{ACTION_ICONS[action.action_type]}</span>
                        <span
                          className="text-xs font-semibold px-2 py-0.5 rounded-full text-white"
                          style={{ background: ACTION_COLORS[action.action_type] }}
                        >
                          {ACTION_LABELS[action.action_type]}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                          +{action.points_earned} pts
                        </span>
                        {isOwn && (
                          <button
                            onClick={() => {
                              if (confirm('Supprimer cette action ?')) {
                                deleteMutation.mutate(action.id)
                              }
                            }}
                            className="text-gray-400 hover:text-red-500 transition-colors"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </div>
                    {action.title && <p className="font-medium text-gray-800 mt-1 text-sm">{action.title}</p>}
                    {action.description && <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{action.description}</p>}
                    <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                      <span>
                        {action.user.first_name
                          ? `${action.user.first_name} ${action.user.last_name}`
                          : action.user.username}
                      </span>
                      {action.address && (
                        <span className="flex items-center gap-1">
                          <MapPin size={10} /> {action.address}
                        </span>
                      )}
                      {action.latitude && <span>📍 GPS</span>}
                      <span>{format(new Date(action.created_at), 'dd MMM yyyy', { locale: fr })}</span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

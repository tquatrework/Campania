import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { actionsApi } from '../api/actions'
import ActionMap from '../components/Map/ActionMap'
import { ACTION_LABELS, ACTION_ICONS, ACTION_COLORS, ActionType } from '../types'

const ALL_TYPES: (ActionType | 'all')[] = ['all', 'affichage', 'boitage', 'marche', 'reunion', 'social', 'autre']

export default function MapView() {
  const [filter, setFilter] = useState<ActionType | undefined>(undefined)

  const { data: actions = [], isLoading } = useQuery({
    queryKey: ['map-actions', filter],
    queryFn: () => actionsApi.map(filter),
  })

  const geoActions = actions.filter((a) => a.latitude && a.longitude)

  return (
    <div className="space-y-4 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Carte des actions</h1>
        <span className="text-sm text-gray-500">{geoActions.length} point{geoActions.length > 1 ? 's' : ''}</span>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {ALL_TYPES.map((type) => {
          const isAll = type === 'all'
          const active = isAll ? !filter : filter === type
          const color = isAll ? '#1d4ed8' : ACTION_COLORS[type as ActionType]
          return (
            <button
              key={type}
              onClick={() => setFilter(isAll ? undefined : (type as ActionType))}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all border-2`}
              style={
                active
                  ? { background: color, color: '#fff', borderColor: color }
                  : { background: '#f9fafb', color: '#374151', borderColor: '#e5e7eb' }
              }
            >
              {isAll ? '🗺️' : ACTION_ICONS[type as ActionType]}
              {isAll ? 'Tout' : ACTION_LABELS[type as ActionType]}
            </button>
          )
        })}
      </div>

      {/* Map */}
      <div className="rounded-2xl overflow-hidden shadow-md border border-gray-200">
        {isLoading ? (
          <div className="h-[500px] flex items-center justify-center bg-gray-100">
            <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
          </div>
        ) : (
          <ActionMap actions={geoActions} height="500px" />
        )}
      </div>

      {/* Action list below map */}
      {geoActions.length === 0 && !isLoading && (
        <div className="text-center py-12 text-gray-400">
          <p className="text-4xl mb-3">🗺️</p>
          <p className="font-medium">Aucune action géolocalisée pour ce filtre</p>
          <p className="text-sm mt-1">Les actions doivent être enregistrées avec la localisation GPS</p>
        </div>
      )}
    </div>
  )
}

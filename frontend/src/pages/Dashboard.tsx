import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { actionsApi } from '../api/actions'
import { gamificationApi } from '../api/badges'
import { useAuthStore } from '../store/authStore'
import { ACTION_LABELS, ACTION_ICONS, ACTION_COLORS, ActionType } from '../types'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { Plus, ChevronRight, Trophy, MapPin } from 'lucide-react'

function StatCard({ label, value, icon, color }: { label: string; value: number; icon: string; color: string }) {
  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex items-center gap-4">
      <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl" style={{ background: color + '20' }}>
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-800">{value}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuthStore()
  const { data: stats } = useQuery({ queryKey: ['stats'], queryFn: () => actionsApi.stats() })
  const { data: myActions } = useQuery({ queryKey: ['my-actions'], queryFn: () => actionsApi.my(5) })
  const { data: myBadges } = useQuery({ queryKey: ['my-badges'], queryFn: gamificationApi.myBadges })
  const { data: leaderboard } = useQuery({ queryKey: ['leaderboard'], queryFn: () => gamificationApi.leaderboard(5) })

  const displayName = user?.first_name ? `${user.first_name} ${user.last_name}` : user?.username

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Welcome banner */}
      <div className="bg-gradient-to-r from-primary-800 to-primary-600 rounded-2xl p-6 text-white">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-primary-200 text-sm">Bonjour,</p>
            <h1 className="text-2xl font-bold mt-0.5">{displayName} 👋</h1>
            <div className="flex items-center gap-4 mt-3">
              <div className="flex items-center gap-1.5 bg-white/20 rounded-full px-3 py-1.5">
                <span className="text-yellow-300">⭐</span>
                <span className="font-semibold text-sm">{user?.points ?? 0} points</span>
              </div>
              <div className="flex items-center gap-1.5 bg-white/20 rounded-full px-3 py-1.5">
                <Trophy size={14} className="text-yellow-300" />
                <span className="font-semibold text-sm">{myBadges?.length ?? 0} badges</span>
              </div>
            </div>
          </div>
          <Link
            to="/actions/new"
            className="flex items-center gap-2 bg-white text-primary-700 font-semibold px-4 py-2.5 rounded-xl text-sm hover:bg-primary-50 transition-colors shadow-sm"
          >
            <Plus size={18} /> Nouvelle action
          </Link>
        </div>
      </div>

      {/* Stats grid */}
      {stats && (
        <div>
          <h2 className="text-lg font-bold text-gray-800 mb-3">Mes actions</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <StatCard label="Total" value={stats.total} icon="🏅" color="#3B82F6" />
            {(Object.entries({
              affichage: stats.affichage,
              boitage: stats.boitage,
              marche: stats.marche,
              reunion: stats.reunion,
              social: stats.social,
            }) as [ActionType, number][]).map(([type, count]) => (
              <StatCard
                key={type}
                label={ACTION_LABELS[type]}
                value={count}
                icon={ACTION_ICONS[type]}
                color={ACTION_COLORS[type]}
              />
            ))}
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent actions */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h2 className="font-bold text-gray-800">Actions récentes</h2>
            <Link to="/actions" className="text-sm text-primary-600 flex items-center gap-1 hover:underline">
              Voir tout <ChevronRight size={16} />
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {myActions?.length === 0 && (
              <div className="p-8 text-center text-gray-400">
                <p className="text-3xl mb-2">📋</p>
                <p className="text-sm">Aucune action pour l'instant</p>
                <Link to="/actions/new" className="mt-3 inline-block text-sm text-primary-600 font-medium hover:underline">
                  Enregistrer ma première action →
                </Link>
              </div>
            )}
            {myActions?.map((action) => (
              <div key={action.id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-gray-50 transition-colors">
                <span className="text-2xl">{ACTION_ICONS[action.action_type]}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">
                    {action.title || ACTION_LABELS[action.action_type]}
                  </p>
                  <div className="flex items-center gap-3 text-xs text-gray-400 mt-0.5">
                    {action.address && (
                      <span className="flex items-center gap-1 truncate">
                        <MapPin size={10} /> {action.address}
                      </span>
                    )}
                    <span>{format(new Date(action.created_at), 'dd MMM', { locale: fr })}</span>
                  </div>
                </div>
                <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                  +{action.points_earned}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Leaderboard */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h2 className="font-bold text-gray-800">Classement</h2>
            <Link to="/gamification" className="text-sm text-primary-600 flex items-center gap-1 hover:underline">
              Voir tout <ChevronRight size={16} />
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {leaderboard?.map((entry) => {
              const isMe = entry.user.id === user?.id
              const medal = entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : entry.rank === 3 ? '🥉' : `#${entry.rank}`
              return (
                <div
                  key={entry.user.id}
                  className={`flex items-center gap-3 px-5 py-3.5 ${isMe ? 'bg-primary-50' : 'hover:bg-gray-50'} transition-colors`}
                >
                  <span className="w-8 text-center text-lg">{medal}</span>
                  <div className="w-8 h-8 rounded-full bg-primary-200 flex items-center justify-center text-primary-700 text-xs font-bold">
                    {entry.user.first_name?.[0] || entry.user.username[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium truncate ${isMe ? 'text-primary-700' : 'text-gray-800'}`}>
                      {entry.user.first_name
                        ? `${entry.user.first_name} ${entry.user.last_name}`
                        : entry.user.username}
                      {isMe && ' (moi)'}
                    </p>
                    <p className="text-xs text-gray-400">{entry.action_count} actions</p>
                  </div>
                  <span className="text-sm font-bold text-yellow-600">⭐ {entry.points}</span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

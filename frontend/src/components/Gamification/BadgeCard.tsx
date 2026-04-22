import { Badge, UserBadge } from '../../types'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

interface Props {
  badge: Badge
  userBadge?: UserBadge
  locked?: boolean
}

export default function BadgeCard({ badge, userBadge, locked = false }: Props) {
  return (
    <div
      className={`relative flex flex-col items-center gap-2 p-4 rounded-2xl border-2 text-center transition-all
        ${locked ? 'border-gray-200 bg-gray-50 opacity-50' : 'border-transparent shadow-md'}
      `}
      style={!locked ? { background: `linear-gradient(135deg, ${badge.color}15, ${badge.color}30)`, borderColor: badge.color + '60' } : undefined}
    >
      <div
        className="w-14 h-14 rounded-full flex items-center justify-center text-2xl shadow-sm"
        style={!locked ? { background: badge.color + '20' } : { background: '#e5e7eb' }}
      >
        {locked ? '🔒' : badge.icon}
      </div>
      <div>
        <p className="font-semibold text-gray-800 text-sm">{badge.name}</p>
        <p className="text-xs text-gray-500 mt-0.5 leading-tight">{badge.description}</p>
      </div>
      {!locked && badge.points_reward > 0 && (
        <span className="text-xs font-medium px-2 py-0.5 rounded-full" style={{ background: badge.color + '20', color: badge.color }}>
          +{badge.points_reward} pts
        </span>
      )}
      {userBadge && (
        <p className="text-xs text-gray-400">
          {format(new Date(userBadge.awarded_at), 'dd MMM yyyy', { locale: fr })}
        </p>
      )}
    </div>
  )
}

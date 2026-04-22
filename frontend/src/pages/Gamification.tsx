import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { gamificationApi } from '../api/badges'
import { useAuthStore } from '../store/authStore'
import BadgeCard from '../components/Gamification/BadgeCard'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import toast from 'react-hot-toast'
import { Trophy, Target, Star } from 'lucide-react'

type Tab = 'leaderboard' | 'badges' | 'challenges'

export default function Gamification() {
  const [tab, setTab] = useState<Tab>('leaderboard')
  const { user } = useAuthStore()
  const qc = useQueryClient()

  const { data: leaderboard = [] } = useQuery({ queryKey: ['leaderboard-full'], queryFn: () => gamificationApi.leaderboard(50) })
  const { data: allBadges = [] } = useQuery({ queryKey: ['all-badges'], queryFn: gamificationApi.allBadges })
  const { data: myBadges = [] } = useQuery({ queryKey: ['my-badges'], queryFn: gamificationApi.myBadges })
  const { data: challenges = [] } = useQuery({ queryKey: ['challenges'], queryFn: gamificationApi.challenges })
  const { data: myChallenges = [] } = useQuery({ queryKey: ['my-challenges'], queryFn: gamificationApi.myChallenges })

  const myBadgeIds = new Set(myBadges.map((ub) => ub.badge.id))
  const myBadgeMap = new Map(myBadges.map((ub) => [ub.badge.id, ub]))
  const myChallengeIds = new Set(myChallenges.map((uc) => uc.challenge.id))

  const joinMutation = useMutation({
    mutationFn: gamificationApi.joinChallenge,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['my-challenges'] })
      toast.success('Tu participes à ce challenge !')
    },
    onError: (err: any) => toast.error(err.response?.data?.detail || 'Erreur'),
  })

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'leaderboard', label: 'Classement', icon: <Trophy size={16} /> },
    { id: 'badges', label: `Badges (${myBadges.length}/${allBadges.length})`, icon: <Star size={16} /> },
    { id: 'challenges', label: 'Challenges', icon: <Target size={16} /> },
  ]

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800">Classement & Gamification</h1>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-medium transition-all
              ${tab === t.id ? 'bg-white text-primary-700 shadow-sm' : 'text-gray-600 hover:text-gray-800'}`}
          >
            {t.icon}
            <span className="hidden sm:block">{t.label}</span>
          </button>
        ))}
      </div>

      {/* Leaderboard */}
      {tab === 'leaderboard' && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {leaderboard.length === 0 ? (
            <div className="py-16 text-center text-gray-400">
              <Trophy size={40} className="mx-auto mb-3 opacity-30" />
              <p>Aucun militant inscrit pour l'instant</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {leaderboard.map((entry) => {
                const isMe = entry.user.id === user?.id
                const medal = entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : entry.rank === 3 ? '🥉' : null
                return (
                  <div
                    key={entry.user.id}
                    className={`flex items-center gap-4 px-5 py-4 ${isMe ? 'bg-primary-50 border-l-4 border-primary-500' : 'hover:bg-gray-50'} transition-colors`}
                  >
                    <div className="w-8 text-center">
                      {medal ? (
                        <span className="text-xl">{medal}</span>
                      ) : (
                        <span className="text-sm font-bold text-gray-400">#{entry.rank}</span>
                      )}
                    </div>
                    <div className="w-10 h-10 rounded-full bg-primary-200 flex items-center justify-center text-primary-700 font-bold text-sm">
                      {entry.user.first_name?.[0] || entry.user.username[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`font-semibold truncate ${isMe ? 'text-primary-700' : 'text-gray-800'}`}>
                        {entry.user.first_name
                          ? `${entry.user.first_name} ${entry.user.last_name}`
                          : entry.user.username}
                        {isMe && <span className="ml-2 text-xs bg-primary-100 text-primary-600 px-2 py-0.5 rounded-full">Moi</span>}
                      </p>
                      <p className="text-xs text-gray-400">
                        {entry.action_count} action{entry.action_count > 1 ? 's' : ''}
                        {entry.user.city && ` · ${entry.user.city}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 font-bold text-yellow-600">
                      <Star size={14} className="fill-yellow-400 text-yellow-400" />
                      {entry.points}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* Badges */}
      {tab === 'badges' && (
        <div>
          {myBadges.length > 0 && (
            <div className="mb-6">
              <h2 className="font-bold text-gray-700 mb-3">Mes badges obtenus ({myBadges.length})</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {myBadges.map((ub) => (
                  <BadgeCard key={ub.id} badge={ub.badge} userBadge={ub} />
                ))}
              </div>
            </div>
          )}
          <div>
            <h2 className="font-bold text-gray-700 mb-3">
              Badges à débloquer ({allBadges.filter((b) => !myBadgeIds.has(b.id)).length})
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {allBadges.filter((b) => !myBadgeIds.has(b.id)).map((badge) => (
                <BadgeCard key={badge.id} badge={badge} locked />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Challenges */}
      {tab === 'challenges' && (
        <div className="space-y-4">
          {challenges.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <Target size={40} className="mx-auto mb-3 opacity-30" />
              <p>Aucun challenge actif pour l'instant</p>
            </div>
          ) : challenges.map((challenge) => {
            const myChallenge = myChallenges.find((uc) => uc.challenge.id === challenge.id)
            const joined = !!myChallenge
            const progress = myChallenge?.progress ?? 0
            const pct = Math.min(100, Math.round((progress / challenge.target_count) * 100))
            const daysLeft = Math.max(0, Math.ceil(
              (new Date(challenge.end_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
            ))
            return (
              <div key={challenge.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{challenge.icon}</span>
                      <h3 className="font-bold text-gray-800">{challenge.title}</h3>
                      {myChallenge?.completed && (
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">✓ Complété</span>
                      )}
                    </div>
                    {challenge.description && <p className="text-sm text-gray-500 mt-1">{challenge.description}</p>}
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                      <span>Objectif : {challenge.target_count} actions</span>
                      <span>Récompense : +{challenge.points_reward} pts</span>
                      <span>⏰ {daysLeft} jour{daysLeft > 1 ? 's' : ''} restant{daysLeft > 1 ? 's' : ''}</span>
                    </div>
                    {joined && (
                      <div className="mt-3">
                        <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                          <span>Progression</span>
                          <span>{progress}/{challenge.target_count} ({pct}%)</span>
                        </div>
                        <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{ width: `${pct}%`, background: myChallenge?.completed ? '#10B981' : '#3B82F6' }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                  {!joined && (
                    <button
                      onClick={() => joinMutation.mutate(challenge.id)}
                      disabled={joinMutation.isPending}
                      className="flex-shrink-0 px-4 py-2 bg-primary-600 text-white text-sm font-semibold rounded-xl hover:bg-primary-700 transition-colors disabled:opacity-60"
                    >
                      Rejoindre
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

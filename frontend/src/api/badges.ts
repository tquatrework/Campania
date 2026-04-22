import api from './client'
import { Badge, UserBadge, Challenge, UserChallenge, LeaderboardEntry } from '../types'

export const gamificationApi = {
  allBadges: async () => {
    const { data } = await api.get<Badge[]>('/gamification/badges')
    return data
  },

  myBadges: async () => {
    const { data } = await api.get<UserBadge[]>('/gamification/my-badges')
    return data
  },

  challenges: async () => {
    const { data } = await api.get<Challenge[]>('/gamification/challenges')
    return data
  },

  myChallenges: async () => {
    const { data } = await api.get<UserChallenge[]>('/gamification/my-challenges')
    return data
  },

  joinChallenge: async (challengeId: number) => {
    const { data } = await api.post<UserChallenge>(`/gamification/challenges/${challengeId}/join`)
    return data
  },

  leaderboard: async (limit = 20) => {
    const { data } = await api.get<LeaderboardEntry[]>('/users/leaderboard', { params: { limit } })
    return data
  },
}

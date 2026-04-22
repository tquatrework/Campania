export type ActionType = 'affichage' | 'boitage' | 'marche' | 'reunion' | 'social' | 'autre'
export type UserRole = 'admin' | 'militant'
export type ContactType = 'maire' | 'elu' | 'associatif' | 'media' | 'personnalite' | 'autre'
export type ContactStatus = 'a_contacter' | 'contacte' | 'soutien' | 'refus' | 'en_attente'

export interface User {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
  phone: string
  city: string
  role: UserRole
  points: number
  avatar_url: string | null
  created_at: string
}

export interface UserPublic {
  id: number
  username: string
  first_name: string
  last_name: string
  city: string
  points: number
  avatar_url: string | null
}

export interface Action {
  id: number
  user_id: number
  action_type: ActionType
  title: string
  description: string
  latitude: number | null
  longitude: number | null
  address: string
  photo_url: string | null
  points_earned: number
  created_at: string
  user: UserPublic
}

export interface ActionStats {
  total: number
  affichage: number
  boitage: number
  marche: number
  reunion: number
  social: number
  autre: number
}

export interface VIPContact {
  id: number
  user_id: number
  name: string
  title: string
  organization: string
  phone: string
  email: string
  notes: string
  contact_type: ContactType
  status: ContactStatus
  city: string
  last_contact_date: string | null
  created_at: string
  updated_at: string
}

export interface Badge {
  id: number
  name: string
  description: string
  icon: string
  color: string
  points_reward: number
}

export interface UserBadge {
  id: number
  badge: Badge
  awarded_at: string
}

export interface Challenge {
  id: number
  title: string
  description: string
  icon: string
  action_type: ActionType | null
  target_count: number
  points_reward: number
  start_date: string
  end_date: string
  is_active: boolean
}

export interface UserChallenge {
  id: number
  challenge: Challenge
  progress: number
  completed: boolean
  completed_at: string | null
}

export interface LeaderboardEntry {
  rank: number
  user: UserPublic
  points: number
  action_count: number
}

export interface Message {
  id: number
  user_id: number
  username: string
  first_name: string
  last_name: string
  avatar_url: string | null
  content: string
  room: string
  created_at: string
}

export const ACTION_LABELS: Record<ActionType, string> = {
  affichage: 'Affichage',
  boitage: 'Boîtage',
  marche: 'Marché',
  reunion: 'Réunion',
  social: 'Réseaux sociaux',
  autre: 'Autre',
}

export const ACTION_ICONS: Record<ActionType, string> = {
  affichage: '📌',
  boitage: '📬',
  marche: '🛒',
  reunion: '🎤',
  social: '📱',
  autre: '✅',
}

export const ACTION_COLORS: Record<ActionType, string> = {
  affichage: '#EC4899',
  boitage: '#10B981',
  marche: '#F97316',
  reunion: '#6366F1',
  social: '#0EA5E9',
  autre: '#6B7280',
}

export const CONTACT_STATUS_LABELS: Record<ContactStatus, string> = {
  a_contacter: 'À contacter',
  contacte: 'Contacté',
  soutien: 'Soutien',
  refus: 'Refus',
  en_attente: 'En attente',
}

export const CONTACT_STATUS_COLORS: Record<ContactStatus, string> = {
  a_contacter: '#6B7280',
  contacte: '#3B82F6',
  soutien: '#10B981',
  refus: '#EF4444',
  en_attente: '#F59E0B',
}

export const CONTACT_TYPE_LABELS: Record<ContactType, string> = {
  maire: 'Maire',
  elu: 'Élu(e)',
  associatif: 'Associatif',
  media: 'Média',
  personnalite: 'Personnalité',
  autre: 'Autre',
}

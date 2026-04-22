import { useRef } from 'react'
import { useForm } from 'react-hook-form'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Camera, Loader2, Star, Award } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../api/client'
import { actionsApi } from '../api/actions'
import { gamificationApi } from '../api/badges'
import { useAuthStore } from '../store/authStore'
import { ACTION_LABELS, ACTION_ICONS } from '../types'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

interface FormData {
  first_name: string
  last_name: string
  phone: string
  city: string
}

export default function Profile() {
  const { user, refreshUser } = useAuthStore()
  const qc = useQueryClient()
  const avatarRef = useRef<HTMLInputElement>(null)

  const { data: stats } = useQuery({ queryKey: ['stats', user?.id], queryFn: () => actionsApi.stats(user?.id) })
  const { data: myBadges = [] } = useQuery({ queryKey: ['my-badges'], queryFn: gamificationApi.myBadges })

  const { register, handleSubmit, formState: { isSubmitting } } = useForm<FormData>({
    defaultValues: {
      first_name: user?.first_name || '',
      last_name: user?.last_name || '',
      phone: user?.phone || '',
      city: user?.city || '',
    },
  })

  const onSubmit = async (data: FormData) => {
    try {
      await api.patch('/users/me', data)
      await refreshUser()
      toast.success('Profil mis à jour !')
    } catch {
      toast.error('Erreur lors de la mise à jour')
    }
  }

  const handleAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const form = new FormData()
    form.append('file', file)
    try {
      await api.post('/users/me/avatar', form)
      await refreshUser()
      toast.success('Avatar mis à jour !')
    } catch {
      toast.error('Erreur lors du téléchargement')
    }
  }

  const initials = user?.first_name
    ? `${user.first_name[0]}${user.last_name?.[0] || ''}`
    : user?.username?.[0] || '?'

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800">Mon profil</h1>

      {/* Avatar & stats */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center gap-5">
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-primary-200 flex items-center justify-center text-primary-700 text-2xl font-bold overflow-hidden">
              {user?.avatar_url ? (
                <img src={user.avatar_url} alt="avatar" className="w-full h-full object-cover" />
              ) : initials}
            </div>
            <button
              onClick={() => avatarRef.current?.click()}
              className="absolute -bottom-1 -right-1 bg-primary-600 text-white rounded-full p-1.5 shadow-md hover:bg-primary-700 transition-colors"
            >
              <Camera size={12} />
            </button>
            <input ref={avatarRef} type="file" accept="image/*" className="hidden" onChange={handleAvatar} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">
              {user?.first_name ? `${user.first_name} ${user.last_name}` : user?.username}
            </h2>
            <p className="text-gray-500 text-sm">@{user?.username}</p>
            <div className="flex items-center gap-3 mt-2">
              <span className="flex items-center gap-1 text-sm font-semibold text-yellow-600">
                <Star size={14} className="fill-yellow-400 text-yellow-400" /> {user?.points ?? 0} points
              </span>
              <span className="flex items-center gap-1 text-sm text-gray-500">
                <Award size={14} /> {myBadges.length} badges
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <h2 className="font-bold text-gray-800 mb-4">Mes statistiques</h2>
          <div className="grid grid-cols-3 gap-3">
            {(Object.entries({
              affichage: stats.affichage,
              boitage: stats.boitage,
              marche: stats.marche,
              reunion: stats.reunion,
              social: stats.social,
              autre: stats.autre,
            }) as [any, number][]).map(([type, count]) => (
              <div key={type} className="text-center p-3 bg-gray-50 rounded-xl">
                <p className="text-2xl">{ACTION_ICONS[type]}</p>
                <p className="text-xl font-bold text-gray-800 mt-1">{count}</p>
                <p className="text-xs text-gray-500">{ACTION_LABELS[type]}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 text-center py-3 bg-primary-50 rounded-xl">
            <p className="text-3xl font-bold text-primary-700">{stats.total}</p>
            <p className="text-sm text-primary-600">actions au total</p>
          </div>
        </div>
      )}

      {/* Edit form */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h2 className="font-bold text-gray-800 mb-5">Modifier mes informations</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Prénom</label>
              <input {...register('first_name')} className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
              <input {...register('last_name')} className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
            <input {...register('phone')} className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Ville</label>
            <input {...register('city')} className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
          >
            {isSubmitting && <Loader2 size={16} className="animate-spin" />}
            Enregistrer les modifications
          </button>
        </form>
      </div>

      {/* Account info */}
      <div className="bg-gray-50 rounded-2xl p-4 text-xs text-gray-400 space-y-1">
        <p>Email : {user?.email}</p>
        <p>Membre depuis : {user?.created_at ? format(new Date(user.created_at), 'dd MMMM yyyy', { locale: fr }) : '-'}</p>
        <p>Rôle : {user?.role}</p>
      </div>
    </div>
  )
}

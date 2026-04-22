import api from './client'
import { Action, ActionStats, ActionType } from '../types'

export const actionsApi = {
  create: async (payload: {
    action_type: ActionType
    title?: string
    description?: string
    latitude?: number
    longitude?: number
    address?: string
    photo?: File
  }): Promise<Action> => {
    const form = new FormData()
    form.append('action_type', payload.action_type)
    if (payload.title) form.append('title', payload.title)
    if (payload.description) form.append('description', payload.description)
    if (payload.latitude != null) form.append('latitude', String(payload.latitude))
    if (payload.longitude != null) form.append('longitude', String(payload.longitude))
    if (payload.address) form.append('address', payload.address)
    if (payload.photo) form.append('photo', payload.photo)
    const { data } = await api.post('/actions', form)
    return data
  },

  list: async (params?: { action_type?: ActionType; user_id?: number; limit?: number }) => {
    const { data } = await api.get<Action[]>('/actions', { params })
    return data
  },

  map: async (action_type?: ActionType) => {
    const { data } = await api.get<Action[]>('/actions/map', { params: { action_type } })
    return data
  },

  my: async (limit = 20) => {
    const { data } = await api.get<Action[]>('/actions/my', { params: { limit } })
    return data
  },

  stats: async (user_id?: number) => {
    const { data } = await api.get<ActionStats>('/actions/stats', { params: { user_id } })
    return data
  },

  delete: async (id: number) => {
    await api.delete(`/actions/${id}`)
  },
}

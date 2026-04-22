import api from './client'
import { VIPContact, ContactStatus, ContactType } from '../types'

export const contactsApi = {
  list: async (params?: { status?: ContactStatus; search?: string }) => {
    const { data } = await api.get<VIPContact[]>('/contacts', { params })
    return data
  },

  get: async (id: number) => {
    const { data } = await api.get<VIPContact>(`/contacts/${id}`)
    return data
  },

  create: async (payload: Partial<VIPContact> & { name: string }) => {
    const { data } = await api.post<VIPContact>('/contacts', payload)
    return data
  },

  update: async (id: number, payload: Partial<VIPContact>) => {
    const { data } = await api.patch<VIPContact>(`/contacts/${id}`, payload)
    return data
  },

  delete: async (id: number) => {
    await api.delete(`/contacts/${id}`)
  },
}

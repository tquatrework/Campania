import api from './client'
import { Message } from '../types'

export const chatApi = {
  history: async (room = 'general', limit = 50) => {
    const { data } = await api.get<Message[]>(`/chat/history/${room}`, { params: { limit } })
    return data
  },
}

import api from './client'
import { User } from '../types'

export const authApi = {
  login: async (username: string, password: string): Promise<string> => {
    const form = new URLSearchParams()
    form.append('username', username)
    form.append('password', password)
    const { data } = await api.post('/auth/login', form, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    })
    return data.access_token
  },

  register: async (payload: {
    username: string
    email: string
    password: string
    first_name?: string
    last_name?: string
    phone?: string
    city?: string
  }): Promise<User> => {
    const { data } = await api.post('/auth/register', payload)
    return data
  },

  me: async (): Promise<User> => {
    const { data } = await api.get('/auth/me')
    return data
  },
}

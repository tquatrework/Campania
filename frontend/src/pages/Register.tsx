import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { Loader2, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'
import { authApi } from '../api/auth'
import { useAuthStore } from '../store/authStore'

interface FormData {
  username: string
  email: string
  password: string
  first_name: string
  last_name: string
  city: string
  phone: string
}

export default function Register() {
  const navigate = useNavigate()
  const { login } = useAuthStore()
  const [showPwd, setShowPwd] = useState(false)
  const { register, handleSubmit, formState: { isSubmitting, errors } } = useForm<FormData>()

  const onSubmit = async (data: FormData) => {
    try {
      await authApi.register(data)
      await login(data.username, data.password)
      toast.success('Compte créé avec succès !')
      navigate('/dashboard')
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Erreur lors de la création du compte')
    }
  }

  const Field = ({ name, label, type = 'text', placeholder, required = false }: any) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}{required && ' *'}</label>
      <input
        {...register(name, { required: required ? 'Champ requis' : false })}
        type={type}
        placeholder={placeholder}
        className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
      />
      {errors[name as keyof FormData] && (
        <p className="text-red-500 text-xs mt-1">{errors[name as keyof FormData]?.message as string}</p>
      )}
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🗳️</div>
          <h1 className="text-3xl font-bold text-white">Campania</h1>
          <p className="text-primary-300 mt-1">Rejoignez l'équipe</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Créer un compte</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Field name="first_name" label="Prénom" placeholder="Jean" />
              <Field name="last_name" label="Nom" placeholder="Dupont" />
            </div>
            <Field name="username" label="Nom d'utilisateur" placeholder="jean.dupont" required />
            <Field name="email" label="Email" type="email" placeholder="jean@exemple.fr" required />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe *</label>
              <div className="relative">
                <input
                  {...register('password', { required: 'Champ requis', minLength: { value: 6, message: '6 caractères minimum' } })}
                  type={showPwd ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 pr-12"
                />
                <button type="button" onClick={() => setShowPwd(v => !v)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
            </div>
            <Field name="city" label="Ville" placeholder="Paris" />
            <Field name="phone" label="Téléphone" placeholder="06 12 34 56 78" />

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
            >
              {isSubmitting && <Loader2 size={18} className="animate-spin" />}
              Créer mon compte
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-gray-600">
            Déjà un compte ?{' '}
            <Link to="/login" className="text-primary-600 font-semibold hover:underline">Se connecter</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

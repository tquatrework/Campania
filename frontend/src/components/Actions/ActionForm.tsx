import { useState, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Camera, MapPin, Loader2, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { actionsApi } from '../../api/actions'
import { ACTION_LABELS, ACTION_ICONS, ActionType } from '../../types'
import { useGeolocation } from '../../hooks/useGeolocation'

const schema = z.object({
  action_type: z.enum(['affichage', 'boitage', 'marche', 'reunion', 'social', 'autre'] as const),
  title: z.string().max(200),
  description: z.string().max(2000),
  address: z.string().max(500),
})
type FormData = z.infer<typeof schema>

interface Props {
  onSuccess?: () => void
  defaultType?: ActionType
}

export default function ActionForm({ onSuccess, defaultType = 'affichage' }: Props) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { action_type: defaultType, title: '', description: '', address: '' },
  })

  const [photo, setPhoto] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const { getPosition, loading: geoLoading } = useGeolocation()

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setPhoto(file)
    const url = URL.createObjectURL(file)
    setPhotoPreview(url)
  }

  const handleGeolocate = async () => {
    try {
      const pos = await getPosition()
      setCoords(pos)
      toast.success('Position capturée !')
    } catch (err: any) {
      toast.error(err.message)
    }
  }

  const onSubmit = async (data: FormData) => {
    try {
      await actionsApi.create({
        ...data,
        latitude: coords?.latitude,
        longitude: coords?.longitude,
        photo: photo ?? undefined,
      })
      toast.success('Action enregistrée ! 🎉')
      reset()
      setPhoto(null)
      setPhotoPreview(null)
      setCoords(null)
      onSuccess?.()
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Erreur lors de l\'enregistrement')
    }
  }

  const actionTypes: ActionType[] = ['affichage', 'boitage', 'marche', 'reunion', 'social', 'autre']

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Type selector */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Type d'action *</label>
        <div className="grid grid-cols-3 gap-2">
          {actionTypes.map((type) => (
            <label
              key={type}
              className="relative flex flex-col items-center gap-1 p-3 rounded-xl border-2 cursor-pointer transition-all
                has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50 border-gray-200 hover:border-gray-300"
            >
              <input type="radio" value={type} {...register('action_type')} className="sr-only" />
              <span className="text-2xl">{ACTION_ICONS[type]}</span>
              <span className="text-xs font-medium text-center text-gray-700">{ACTION_LABELS[type]}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Title */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Titre (optionnel)</label>
        <input
          {...register('title')}
          placeholder="Affichage rue de la Paix..."
          className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <textarea
          {...register('description')}
          rows={3}
          placeholder="Quelques précisions..."
          className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>

      {/* Address */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Adresse</label>
        <input
          {...register('address')}
          placeholder="Rue, ville..."
          className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>

      {/* Geolocation */}
      <div>
        <button
          type="button"
          onClick={handleGeolocate}
          disabled={geoLoading}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all w-full justify-center
            ${coords
              ? 'bg-green-50 text-green-700 border-2 border-green-400'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-2 border-transparent'}`}
        >
          {geoLoading ? <Loader2 size={16} className="animate-spin" /> : <MapPin size={16} />}
          {coords ? `Position capturée ✓ (${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)})` : 'Localiser ma position GPS'}
        </button>
      </div>

      {/* Photo */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Photo justificative</label>
        <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handlePhotoChange} />
        {photoPreview ? (
          <div className="relative">
            <img src={photoPreview} alt="preview" className="w-full max-h-48 object-cover rounded-xl" />
            <button
              type="button"
              onClick={() => { setPhoto(null); setPhotoPreview(null) }}
              className="absolute top-2 right-2 bg-white rounded-full p-1 shadow"
            >
              <X size={16} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="w-full flex flex-col items-center gap-2 p-6 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-primary-400 hover:text-primary-600 transition-colors"
          >
            <Camera size={28} />
            <span className="text-sm">Prendre ou choisir une photo</span>
          </button>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-3 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
      >
        {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : null}
        {isSubmitting ? 'Enregistrement...' : 'Valider l\'action'}
      </button>
    </form>
  )
}

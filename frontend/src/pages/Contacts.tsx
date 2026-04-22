import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Phone, Mail, Building, MapPin, Edit2, Trash2, Search, X } from 'lucide-react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { contactsApi } from '../api/contacts'
import {
  VIPContact, ContactType, ContactStatus,
  CONTACT_STATUS_LABELS, CONTACT_STATUS_COLORS,
  CONTACT_TYPE_LABELS
} from '../types'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

type FormData = Omit<VIPContact, 'id' | 'user_id' | 'created_at' | 'updated_at' | 'last_contact_date'>

const STATUS_OPTIONS: ContactStatus[] = ['a_contacter', 'contacte', 'en_attente', 'soutien', 'refus']
const TYPE_OPTIONS: ContactType[] = ['maire', 'elu', 'associatif', 'media', 'personnalite', 'autre']

function ContactModal({ contact, onClose }: { contact?: VIPContact | null; onClose: () => void }) {
  const qc = useQueryClient()
  const { register, handleSubmit, formState: { isSubmitting } } = useForm<FormData>({
    defaultValues: contact ? {
      name: contact.name, title: contact.title, organization: contact.organization,
      phone: contact.phone, email: contact.email, notes: contact.notes,
      contact_type: contact.contact_type, status: contact.status, city: contact.city,
    } : { contact_type: 'autre', status: 'a_contacter' },
  })

  const onSubmit = async (data: FormData) => {
    try {
      if (contact) {
        await contactsApi.update(contact.id, data)
        toast.success('Contact mis à jour')
      } else {
        await contactsApi.create(data as any)
        toast.success('Contact ajouté !')
      }
      qc.invalidateQueries({ queryKey: ['contacts'] })
      qc.invalidateQueries({ queryKey: ['my-badges'] })
      onClose()
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Erreur')
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-gray-800">{contact ? 'Modifier' : 'Nouveau contact VIP'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Nom complet *</label>
              <input {...register('name', { required: true })} className="input" placeholder="Jean Dupont" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Titre / Fonction</label>
              <input {...register('title')} className="input" placeholder="Maire, Député..." />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
              <select {...register('contact_type')} className="input">
                {TYPE_OPTIONS.map((t) => <option key={t} value={t}>{CONTACT_TYPE_LABELS[t]}</option>)}
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Organisation</label>
              <input {...register('organization')} className="input" placeholder="Mairie de Paris..." />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
              <input {...register('phone')} className="input" placeholder="06..." />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input {...register('email')} className="input" type="email" placeholder="contact@..." />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ville</label>
              <input {...register('city')} className="input" placeholder="Paris" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Statut</label>
              <select {...register('status')} className="input">
                {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{CONTACT_STATUS_LABELS[s]}</option>)}
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <textarea {...register('notes')} rows={3} className="input resize-none" placeholder="Contexte, prochaine étape..." />
            </div>
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 transition-colors"
          >
            {isSubmitting ? 'Enregistrement...' : (contact ? 'Mettre à jour' : 'Ajouter le contact')}
          </button>
        </form>
      </div>
    </div>
  )
}

export default function Contacts() {
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<VIPContact | null>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<ContactStatus | undefined>()
  const qc = useQueryClient()

  const { data: contacts = [], isLoading } = useQuery({
    queryKey: ['contacts', statusFilter, search],
    queryFn: () => contactsApi.list({ status: statusFilter, search: search || undefined }),
  })

  const deleteMutation = useMutation({
    mutationFn: contactsApi.delete,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['contacts'] })
      toast.success('Contact supprimé')
    },
  })

  const markContacted = async (contact: VIPContact) => {
    await contactsApi.update(contact.id, { status: 'contacte', last_contact_date: new Date().toISOString() })
    qc.invalidateQueries({ queryKey: ['contacts'] })
    toast.success('Marqué comme contacté')
  }

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      {(showModal || editing) && (
        <ContactModal
          contact={editing}
          onClose={() => { setShowModal(false); setEditing(null) }}
        />
      )}

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Contacts VIP</h1>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-primary-700 transition-colors"
        >
          <Plus size={18} /> Ajouter
        </button>
      </div>

      {/* Search & filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="Rechercher un contact..."
          />
        </div>
        <select
          value={statusFilter || ''}
          onChange={(e) => setStatusFilter((e.target.value as ContactStatus) || undefined)}
          className="px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
        >
          <option value="">Tous les statuts</option>
          {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{CONTACT_STATUS_LABELS[s]}</option>)}
        </select>
      </div>

      {/* Stats bar */}
      <div className="flex gap-2 flex-wrap">
        {STATUS_OPTIONS.map((s) => {
          const count = contacts.filter((c) => c.status === s).length
          if (count === 0) return null
          return (
            <span
              key={s}
              className="flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full text-white"
              style={{ background: CONTACT_STATUS_COLORS[s] }}
            >
              {CONTACT_STATUS_LABELS[s]} · {count}
            </span>
          )
        })}
      </div>

      {/* List */}
      {isLoading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => <div key={i} className="h-24 bg-gray-100 rounded-2xl animate-pulse" />)}
        </div>
      ) : contacts.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-5xl mb-3">📒</p>
          <p className="font-medium">Aucun contact VIP</p>
          <button onClick={() => setShowModal(true)} className="mt-3 text-sm text-primary-600 font-medium hover:underline">
            Ajouter mon premier contact →
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {contacts.map((contact) => (
            <div key={contact.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-gray-800">{contact.name}</h3>
                    <span
                      className="text-xs font-medium px-2 py-0.5 rounded-full text-white"
                      style={{ background: CONTACT_STATUS_COLORS[contact.status] }}
                    >
                      {CONTACT_STATUS_LABELS[contact.status]}
                    </span>
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                      {CONTACT_TYPE_LABELS[contact.contact_type]}
                    </span>
                  </div>
                  {(contact.title || contact.organization) && (
                    <p className="text-sm text-gray-600 mt-0.5">
                      {contact.title}{contact.title && contact.organization && ' · '}{contact.organization}
                    </p>
                  )}
                  <div className="flex items-center gap-4 mt-2 text-xs text-gray-400 flex-wrap">
                    {contact.city && <span className="flex items-center gap-1"><MapPin size={10} />{contact.city}</span>}
                    {contact.phone && <a href={`tel:${contact.phone}`} className="flex items-center gap-1 hover:text-primary-600 transition-colors"><Phone size={10} />{contact.phone}</a>}
                    {contact.email && <a href={`mailto:${contact.email}`} className="flex items-center gap-1 hover:text-primary-600 transition-colors"><Mail size={10} />{contact.email}</a>}
                    {contact.last_contact_date && (
                      <span>Dernier contact : {format(new Date(contact.last_contact_date), 'dd MMM yyyy', { locale: fr })}</span>
                    )}
                  </div>
                  {contact.notes && <p className="text-xs text-gray-500 mt-2 line-clamp-2 bg-gray-50 px-3 py-2 rounded-lg">{contact.notes}</p>}
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  {contact.status === 'a_contacter' && (
                    <button
                      onClick={() => markContacted(contact)}
                      className="text-xs bg-blue-50 text-blue-600 px-2 py-1.5 rounded-lg hover:bg-blue-100 transition-colors font-medium"
                    >
                      <Phone size={12} className="inline mr-1" />Contacté
                    </button>
                  )}
                  <button onClick={() => setEditing(contact)} className="p-1.5 text-gray-400 hover:text-primary-600 transition-colors rounded-lg hover:bg-gray-100">
                    <Edit2 size={15} />
                  </button>
                  <button
                    onClick={() => { if (confirm('Supprimer ce contact ?')) deleteMutation.mutate(contact.id) }}
                    className="p-1.5 text-gray-400 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import { Action, ACTION_COLORS, ACTION_ICONS, ACTION_LABELS } from '../../types'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import 'leaflet/dist/leaflet.css'

// Fix leaflet default icon
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

function createColoredIcon(color: string, emoji: string) {
  return L.divIcon({
    className: '',
    html: `<div style="
      background: ${color};
      width: 36px;
      height: 36px;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      border: 3px solid white;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      display: flex;
      align-items: center;
      justify-content: center;
    "><span style="transform:rotate(45deg);font-size:16px;display:block;text-align:center;line-height:30px">${emoji}</span></div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -36],
  })
}

interface Props {
  actions: Action[]
  height?: string
}

export default function ActionMap({ actions, height = '500px' }: Props) {
  return (
    <MapContainer
      center={[46.603354, 1.888334]}
      zoom={6}
      style={{ height, width: '100%', borderRadius: '0.75rem' }}
      className="z-0"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {actions.map((action) => {
        if (!action.latitude || !action.longitude) return null
        const color = ACTION_COLORS[action.action_type] || '#6B7280'
        const emoji = ACTION_ICONS[action.action_type] || '✅'
        const icon = createColoredIcon(color, emoji)
        return (
          <Marker
            key={action.id}
            position={[action.latitude, action.longitude]}
            icon={icon}
          >
            <Popup>
              <div className="min-w-40">
                <div className="flex items-center gap-1 font-semibold text-gray-800 mb-1">
                  <span>{emoji}</span>
                  <span>{ACTION_LABELS[action.action_type]}</span>
                </div>
                {action.title && <p className="text-sm font-medium">{action.title}</p>}
                {action.description && <p className="text-xs text-gray-600 mt-0.5">{action.description}</p>}
                {action.address && <p className="text-xs text-gray-500 mt-1">📍 {action.address}</p>}
                {action.photo_url && (
                  <img
                    src={action.photo_url}
                    alt="photo"
                    className="mt-2 rounded w-full max-w-48 object-cover"
                    style={{ maxHeight: 120 }}
                  />
                )}
                <div className="mt-2 flex items-center justify-between text-xs text-gray-400">
                  <span>
                    {action.user.first_name
                      ? `${action.user.first_name} ${action.user.last_name}`
                      : action.user.username}
                  </span>
                  <span>{format(new Date(action.created_at), 'dd MMM yyyy', { locale: fr })}</span>
                </div>
              </div>
            </Popup>
          </Marker>
        )
      })}
    </MapContainer>
  )
}

import { useState, useCallback } from 'react'

interface GeoPosition {
  latitude: number
  longitude: number
}

interface GeoState {
  position: GeoPosition | null
  error: string | null
  loading: boolean
}

export function useGeolocation() {
  const [state, setState] = useState<GeoState>({ position: null, error: null, loading: false })

  const getPosition = useCallback((): Promise<GeoPosition> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        const err = 'La géolocalisation n\'est pas disponible sur cet appareil'
        setState((s) => ({ ...s, error: err }))
        reject(new Error(err))
        return
      }

      setState({ position: null, error: null, loading: true })

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const position = { latitude: pos.coords.latitude, longitude: pos.coords.longitude }
          setState({ position, error: null, loading: false })
          resolve(position)
        },
        (err) => {
          const msg = err.code === 1
            ? 'Permission de localisation refusée'
            : 'Impossible d\'obtenir la position'
          setState({ position: null, error: msg, loading: false })
          reject(new Error(msg))
        },
        { enableHighAccuracy: true, timeout: 10000 }
      )
    })
  }, [])

  return { ...state, getPosition }
}

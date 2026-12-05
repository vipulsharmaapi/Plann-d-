import { useEffect, useState } from 'react'
import { photoUrl, type PlacePhoto } from '../lib/venues'
import { needsGoogleFrame, placesOperation } from '../mobile/googleFrame'

export function useVenuePhoto(photo?: PlacePhoto) {
  const remote = needsGoogleFrame()
  const name = photo?.name
  const [resolved, setResolved] = useState<{ name: string; url: string } | null>(null)
  useEffect(() => {
    if (!remote || !name) return
    const controller = new AbortController()
    placesOperation<string>({ action: 'photo', name }, controller.signal)
      .then((url) => {
        if (!controller.signal.aborted) setResolved({ name, url })
      })
      .catch(() => {})
    return () => controller.abort()
  }, [remote, name])
  if (remote) return resolved && resolved.name === name ? resolved.url : null
  return photo ? photoUrl(photo) : null
}

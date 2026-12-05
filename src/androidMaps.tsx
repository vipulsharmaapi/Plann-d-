import { createRoot } from 'react-dom/client'
import './index.css'
import './mobile/googleFrame.css'
import { GooglePlanMap } from './components/JaipurMap'
import { GoogleVenueMap } from './components/VenueMap'
import { GooglePinMap } from './components/VenuePinMap'
import {
  discoverVenues,
  searchVenuesGoogle,
  loadVenue,
  photoUrl,
  VENUE_CATEGORIES,
  type VenueBounds,
} from './lib/venues'
import {
  MESSAGE_TYPE,
  PACKAGED_ORIGIN,
  type FrameView,
  type FrameEvent,
  type PlacesOperation,
} from './mobile/googleFrame'

function send(event: FrameEvent) {
  window.parent.postMessage({ type: MESSAGE_TYPE, event }, PACKAGED_ORIGIN)
}
const root = createRoot(document.getElementById('maps-root')!)
function show(view: FrameView) {
  if (view.kind === 'pin') {
    root.render(
      <GooglePinMap value={view.value} onChange={(point) => send({ action: 'point', point })} />,
    )
  } else if (view.kind === 'plans' && Array.isArray(view.plans)) {
    root.render(
      <GooglePlanMap
        plans={view.plans}
        selected={view.plans.find((p) => p.id === view.selectedId)}
        onSelect={(p) => send({ action: 'select', id: p.id })}
        onDetails={(p) => send({ action: 'details', id: p.id })}
      />,
    )
  } else if (view.kind === 'venues' && Array.isArray(view.places)) {
    root.render(
      <GoogleVenueMap
        places={view.places}
        selectedId={view.selectedId}
        onSelect={(id) => send({ action: 'select', id })}
        onPost={(place) => send({ action: 'post', id: place.id })}
        onSearchArea={
          view.canSearchArea ? (bounds) => send({ action: 'bounds', bounds }) : undefined
        }
      />,
    )
  }
}

// Reuse the website's field masks, Jaipur search boundaries and authentication. The frame
// accepts only these public Places operations and never receives account or session data.
function validBounds(value?: VenueBounds) {
  return (
    !value ||
    ([value.north, value.south, value.east, value.west].every(Number.isFinite) &&
      value.north >= value.south &&
      value.east >= value.west &&
      value.north <= 90 &&
      value.south >= -90 &&
      value.east <= 180 &&
      value.west >= -180)
  )
}
async function handle(operation: PlacesOperation, signal: AbortSignal) {
  if (
    operation.action === 'suggest' &&
    typeof operation.query === 'string' &&
    operation.query.trim().length >= 3
  )
    return searchVenuesGoogle(operation.query.trim().slice(0, 250), signal)
  if (operation.action === 'details') {
    const p = operation.plan
    if (
      typeof p?.venueName === 'string' &&
      p.venueName.length <= 250 &&
      Number.isFinite(p.lat) &&
      Number.isFinite(p.lng) &&
      (!p.googlePlaceId || typeof p.googlePlaceId === 'string')
    ) {
      return loadVenue(p, signal)
    }
  }
  if (operation.action === 'search') {
    const s = operation.selection
    const validSelection =
      typeof s === 'string'
        ? VENUE_CATEGORIES.some((c) => c.activity === s)
        : typeof s?.query === 'string' && typeof s.area === 'string'
    if (
      validSelection &&
      validBounds(operation.bounds) &&
      (!operation.pageToken ||
        (typeof operation.pageToken === 'string' && operation.pageToken.length < 4096))
    ) {
      return discoverVenues(s, signal, operation.pageToken, operation.bounds)
    }
  }
  if (
    operation.action === 'photo' &&
    typeof operation.name === 'string' &&
    operation.name.length <= 3000
  ) {
    const url = photoUrl({ name: operation.name })
    if (url) {
      const response = await fetch(url + '&skipHttpRedirect=true', { signal, credentials: 'omit' })
      if (response.ok) {
        const { photoUri } = await response.json()
        if (typeof photoUri === 'string' && new URL(photoUri).protocol === 'https:') return photoUri
      }
    }
  }
  throw new Error('Venue unavailable')
}
if (window.parent !== window) {
  window.addEventListener('message', (event) => {
    if (
      event.source !== window.parent ||
      event.origin !== PACKAGED_ORIGIN ||
      event.data?.type !== MESSAGE_TYPE
    )
      return
    if (event.data.view) return show(event.data.view)
    const port = event.ports[0]
    if (!port || !event.data.request) return
    const controller = new AbortController()
    port.onmessage = (event) => {
      if (event.data?.cancel) controller.abort()
    }
    handle(event.data.request, controller.signal)
      .then((value) => port.postMessage({ ok: true, value }))
      .catch(() => port.postMessage({ ok: false }))
      .finally(() => port.close())
  })
  new ResizeObserver(() =>
    send({ action: 'height', pixels: document.getElementById('maps-root')!.offsetHeight }),
  ).observe(document.getElementById('maps-root')!)
  window.parent.postMessage({ type: MESSAGE_TYPE, ready: true }, PACKAGED_ORIGIN)
}

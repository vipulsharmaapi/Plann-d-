import { PUBLIC_SITE, isAndroidApp } from '../lib/platform'
import type { ActivityKey, Intent } from '../types'
import type { DiscoverableVenue, VenueBounds, VenueLocation, VenueSearch } from '../lib/venues'

export const GOOGLE_FRAME_ORIGIN = PUBLIC_SITE
export const GOOGLE_FRAME_URL = GOOGLE_FRAME_ORIGIN + '/android-maps.html'
export const PACKAGED_ORIGIN = 'https://localhost'
export const MESSAGE_TYPE = 'plannd.google.v1'
export const needsGoogleFrame = () => isAndroidApp() && window.location.origin === PACKAGED_ORIGIN

export type Point = { lat: number; lng: number }
export type PlanPin = Pick<
  Intent,
  | 'id'
  | 'activity'
  | 'title'
  | 'venueName'
  | 'lat'
  | 'lng'
  | 'date'
  | 'startsAt'
  | 'endsAt'
  | 'spotsFilled'
  | 'spotsNeeded'
>
export type FrameView =
  | { kind: 'plans'; plans: PlanPin[]; selectedId?: string }
  | {
      kind: 'venues'
      places: DiscoverableVenue[]
      selectedId: string | null
      canSearchArea: boolean
    }
  | { kind: 'pin'; value: Point | null }

export type FrameEvent =
  | { action: 'select' | 'details' | 'post'; id: string | null }
  | { action: 'bounds'; bounds: VenueBounds }
  | { action: 'point'; point: Point }
  | { action: 'height'; pixels: number }

export type PlacesOperation =
  | {
      action: 'search'
      selection: ActivityKey | VenueSearch
      pageToken?: string
      bounds?: VenueBounds
    }
  | { action: 'suggest'; query: string }
  | { action: 'details'; plan: VenueLocation }
  | { action: 'photo'; name: string }

type SharedFrame = { element: HTMLIFrameElement; ready: Promise<void> }
let shared: SharedFrame | undefined

// Google checks the real HTTPS request origin. Only public place operations run in this document.
function placesFrame(): SharedFrame {
  if (shared) return shared
  const element = document.createElement('iframe')
  element.hidden = true
  element.title = 'Google venue data'
  element.setAttribute('sandbox', 'allow-scripts allow-same-origin')
  element.src = GOOGLE_FRAME_URL
  const ready = new Promise<void>((resolve, reject) => {
    const finish = (error?: Error) => {
      clearTimeout(timer)
      element.onerror = null
      window.removeEventListener('message', receive)
      if (error) {
        element.remove()
        shared = undefined
        reject(error)
      } else resolve()
    }
    const receive = (event: MessageEvent) => {
      if (
        event.origin === GOOGLE_FRAME_ORIGIN &&
        event.source === element.contentWindow &&
        event.data?.type === MESSAGE_TYPE &&
        event.data.ready === true
      )
        finish()
    }
    const timer = window.setTimeout(() => finish(new Error('Venue service did not load')), 15000)
    window.addEventListener('message', receive)
    element.onerror = () => finish(new Error('Venue service is unavailable'))
  })
  shared = { element, ready }
  document.body.appendChild(element)
  return shared
}

export async function placesOperation<T>(
  request: PlacesOperation,
  signal: AbortSignal,
): Promise<T> {
  signal.throwIfAborted()
  const frame = placesFrame()
  await frame.ready
  signal.throwIfAborted()
  return new Promise<T>((resolve, reject) => {
    const channel = new MessageChannel()
    const finish = () => {
      clearTimeout(timer)
      signal.removeEventListener('abort', abort)
      channel.port1.close()
    }
    const abort = () => {
      channel.port1.postMessage({ cancel: true })
      finish()
      reject(new DOMException('Request cancelled', 'AbortError'))
    }
    const timer = window.setTimeout(() => {
      channel.port1.postMessage({ cancel: true })
      finish()
      reject(new Error('Venue information is temporarily unavailable'))
    }, 18000)
    signal.addEventListener('abort', abort, { once: true })
    channel.port1.onmessage = ({ data }) => {
      finish()
      if (data?.ok === true) resolve(data.value as T)
      else reject(new Error('Venue information is temporarily unavailable'))
    }
    frame.element.contentWindow!.postMessage({ type: MESSAGE_TYPE, request }, GOOGLE_FRAME_ORIGIN, [
      channel.port2,
    ])
  })
}

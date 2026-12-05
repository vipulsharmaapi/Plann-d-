import { Capacitor } from '@capacitor/core'

export const PUBLIC_SITE = 'https://mediumvioletred-stork-498786.hostingersite.com'
const PLAN_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export const isAndroidApp = () => Capacitor.getPlatform() === 'android'
export const isPlanId = (value: unknown): value is string =>
  typeof value === 'string' && PLAN_ID.test(value)

export function publicOrigin() {
  return isAndroidApp() ? PUBLIC_SITE : location.origin
}

export function publicPlanLink(id: string | null) {
  const url = new URL('/', publicOrigin())
  if (isPlanId(id)) url.searchParams.set('p', id)
  return url.href
}

export function sharedPlanId(value?: string) {
  if (!value) return null
  try {
    const url = new URL(value)
    const ids = url.searchParams.getAll('p')
    if (url.origin !== PUBLIC_SITE || url.username || url.password || url.pathname !== '/')
      return null
    return ids.length === 1 && isPlanId(ids[0]) ? ids[0] : null
  } catch {
    return null
  }
}

// Android may reclaim the WebView while the user reads their verification email.
export function checkpointStorage() {
  return isAndroidApp() ? localStorage : sessionStorage
}

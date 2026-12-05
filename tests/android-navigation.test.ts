// @vitest-environment jsdom
import { beforeEach, afterEach, expect, test, vi } from 'vitest'
import { addToCalendar } from '../src/lib/calendar'
import type { Intent } from '../src/types'
import { handleAndroidBack, listenToAndroidNavigation } from '../src/lib/androidNavigation'
import { readPendingAuth, rememberPendingAuth } from '../src/lib/authFlow'
import { readAuthIntent, rememberAuthIntent } from '../src/lib/navigation'
import { publicPlanLink, PUBLIC_SITE, sharedPlanId } from '../src/lib/platform'

const device = vi.hoisted(() => ({
  platform: 'android',
  listeners: new Map<string, (data: { url: string }) => void>(),
  launch: vi.fn<() => Promise<{ url: string } | undefined>>(),
  minimize: vi.fn(),
  openCalendar: vi.fn(),
}))
vi.mock('@capacitor/core', () => ({
  Capacitor: { getPlatform: () => device.platform },
  registerPlugin: (name: string) =>
    name === 'PlanCalendar' ? { openEditor: device.openCalendar } : {},
}))
vi.mock('@capacitor/app', () => ({
  App: {
    getLaunchUrl: device.launch,
    minimizeApp: device.minimize,
    addListener: (name: string, cb: (data: { url: string }) => void) => {
      device.listeners.set(name, cb)
      return Promise.resolve({ remove: () => device.listeners.delete(name) })
    },
  },
}))

const plan = '7316ae01-df64-4202-aa40-34954b566498'
const link = `${PUBLIC_SITE}/?p=${plan}`
beforeEach(() => {
  const entries = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => entries.set(key, value),
    removeItem: (key: string) => entries.delete(key),
  })
})
afterEach(() => {
  document.body.replaceChildren()
  history.replaceState(null, '', '/')
  sessionStorage.clear()
  vi.unstubAllGlobals()
  device.listeners.clear()
  vi.restoreAllMocks()
  vi.clearAllMocks()
  device.platform = 'android'
})

test('only production HTTPS plan URLs supply a public plan id; campaign fields are discarded', () => {
  expect(publicPlanLink(plan)).toBe(link)
  expect(sharedPlanId(link + '&utm_source=instagram')).toBe(plan)
  for (const url of [
    link.replace('https:', 'http:'),
    link.replace('https://', 'https://name:password@'),
    link.replace('/?p', '/other?p'),
    link.replace('.com/', '.com.example/'),
    link + '&p=' + plan,
    link.replace(plan, 'invalid'),
    'intent://open?url=' + link,
  ])
    expect(sharedPlanId(url)).toBeNull()
  device.platform = 'web'
  expect(publicPlanLink(plan)).toBe(`${location.origin}/?p=${plan}`)
})

test('after process death, APK can recover an outstanding join and email step but never the OTP', () => {
  history.replaceState(null, '', '/?p=' + plan)
  rememberAuthIntent('plan')
  const emailProgress = {
    email: 'guest@example.com',
    step: 'code' as const,
    sentAt: Date.now(),
    token: '123456',
  }
  rememberPendingAuth(emailProgress)
  sessionStorage.clear()
  history.replaceState(null, '', '/')
  expect(readAuthIntent()?.planId).toBe(plan)
  expect(readPendingAuth()?.email).toBe(emailProgress.email)
  expect(localStorage.getItem('plannd:pending-email')).not.toContain(emailProgress.token)
  rememberAuthIntent(null)
  rememberPendingAuth(null)
  expect(readAuthIntent()).toBeNull()
  expect(readPendingAuth()).toBeNull()
})

test('warm plan link wins over a delayed cold-start result; listeners stop on unmount', async () => {
  let ready!: (v: { url: string }) => void
  device.launch.mockImplementation(
    () =>
      new Promise((resolve) => {
        ready = resolve
      }),
  )
  const cold = vi.fn(),
    open = vi.fn()
  const stop = listenToAndroidNavigation(cold, open)
  const receive = device.listeners.get('appUrlOpen')!
  receive({ url: link })
  ready({ url: link.replace(plan, '20cd624e-ac6d-4e7e-8cfc-d9f6780c1091') })
  await Promise.resolve()
  expect(open).toHaveBeenCalledExactlyOnceWith(plan)
  expect(cold).not.toHaveBeenCalled()
  stop()
  receive({ url: link })
  expect(open).toHaveBeenCalledTimes(1)
  await Promise.resolve()
  expect(device.listeners.size).toBe(0)
})

test('Android Back dismisses the front sheet before navigating; at the root it backgrounds the app', () => {
  const back = vi.spyOn(history, 'back').mockImplementation(() => {})
  const sheet = document.createElement('dialog')
  sheet.open = true
  sheet.addEventListener('cancel', () => sheet.remove())
  document.body.append(sheet)
  handleAndroidBack(true)
  expect(sheet.isConnected).toBe(false)
  expect(back).not.toHaveBeenCalled()
  handleAndroidBack(true)
  expect(back).toHaveBeenCalledOnce()
  history.replaceState(null, '', '/?p=' + plan)
  handleAndroidBack(false)
  expect(location.search).toBe('')
  handleAndroidBack(false)
  expect(device.minimize).toHaveBeenCalledOnce()
})

test('Android calendar editor receives IST instants, venue and the public plan link', async () => {
  const event = {
    id: plan,
    title: 'Meet for coffee',
    date: '2026-12-06',
    startsAt: '13:30',
    endsAt: '16:00',
    venueName: 'Jaipur café',
  } as Intent
  await addToCalendar(event)
  expect(device.openCalendar).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({
      start: Date.parse('2026-12-06T08:00:00Z'),
      end: Date.parse('2026-12-06T10:30:00Z'),
      venue: event.venueName,
      description: expect.stringContaining(link),
    }),
  )
  device.openCalendar.mockRejectedValueOnce(
    new Error('No calendar app is available on this device.'),
  )
  await expect(addToCalendar(event)).rejects.toThrow('No calendar app')
})

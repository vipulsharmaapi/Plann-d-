// @vitest-environment jsdom
import { afterEach, expect, test, vi } from 'vitest'
import { act, cleanup, render, screen } from '@testing-library/react'
import HostedGoogleMap from '../src/mobile/HostedGoogleMap'
import { GOOGLE_FRAME_ORIGIN, MESSAGE_TYPE, placesOperation } from '../src/mobile/googleFrame'

afterEach(cleanup)

test('only the hosted map can receive map data and select a point', () => {
  const onAction = vi.fn()
  const view = { kind: 'pin', value: { lat: 26.9, lng: 75.8 } } as const
  render(<HostedGoogleMap view={view} title="Meeting point" onAction={onAction} />)
  const child = (screen.getByTitle('Meeting point') as HTMLIFrameElement).contentWindow!
  const post = vi.spyOn(child, 'postMessage').mockImplementation(() => {})
  const deliver = (origin: string, source: Window, data: object) =>
    act(() => {
      window.dispatchEvent(
        new MessageEvent('message', { origin, source, data: { type: MESSAGE_TYPE, ...data } }),
      )
    })
  deliver('https://another.example', child, { ready: true })
  deliver(GOOGLE_FRAME_ORIGIN, window, { ready: true })
  expect(post).not.toHaveBeenCalled()
  deliver(GOOGLE_FRAME_ORIGIN, child, { ready: true })
  expect(post).toHaveBeenCalledWith({ type: MESSAGE_TYPE, view }, GOOGLE_FRAME_ORIGIN)
  const event = { action: 'point', point: view.value }
  deliver('https://another.example', child, { event })
  deliver(GOOGLE_FRAME_ORIGIN, window, { event })
  expect(onAction).not.toHaveBeenCalled()
  deliver(GOOGLE_FRAME_ORIGIN, child, { event })
  expect(onAction).toHaveBeenCalledWith(event)
})

test('places search travels over a per-request channel and returns a public result', async () => {
  const request = {
    action: 'search',
    selection: { query: 'football', area: 'Mansarovar' },
  } as const
  const pending = placesOperation(request, new AbortController().signal)
  const frame = document.querySelector('iframe[title="Google venue data"]') as HTMLIFrameElement
  const target = frame.contentWindow!
  const publicResult = { places: [{ id: 'test-public-place', displayName: { text: 'Football' } }] }
  const post = vi.spyOn(target, 'postMessage').mockImplementation((data, origin, ports) => {
    expect(origin).toBe(GOOGLE_FRAME_ORIGIN)
    expect(data).toEqual({ type: MESSAGE_TYPE, request })
    const channel = (ports as MessagePort[])[0]
    channel.postMessage({ ok: true, value: publicResult })
    channel.close()
  })
  window.dispatchEvent(
    new MessageEvent('message', {
      source: target,
      origin: GOOGLE_FRAME_ORIGIN,
      data: { type: MESSAGE_TYPE, ready: true },
    }),
  )
  await expect(pending).resolves.toEqual(publicResult)
  expect(post).toHaveBeenCalledOnce()
  frame.remove()
})

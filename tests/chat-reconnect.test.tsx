// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import ChatSheet from '../src/components/ChatSheet'
import type { Auth } from '../src/hooks/useAuth'
import type { Intent } from '../src/types'
import type { Message } from '../src/lib/messages'

const api = vi.hoisted(() => ({
  from: vi.fn(),
  channel: vi.fn(),
  rpc: vi.fn(),
  removeChannel: vi.fn(),
}))
vi.mock('../src/lib/supabase', () => ({ supabase: api }))
vi.mock('../src/components/Avatar', () => ({ default: () => null }))

const timestamp = '2026-12-05T09:00:00.000Z'
const message = (i: number): Message => ({
  id: String(i).padStart(4, '0'),
  created_at: timestamp,
  user_id: 'guest',
  body: 'Message ' + i,
  reply_to: null,
})
const auth = { session: { user: { id: 'host' } } } as Auth
const plan = (id: string) => ({ id, title: 'Plan ' + id, activity: 'coffee' }) as Intent
let stored: Message[]
let permitted: boolean
let pauseRead: (() => Promise<void>) | undefined
let subscribe: (status: string) => void
let emitInsert: (payload: { new: Message }) => void
let messageReads: number

beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn()
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function () {
    this.open = false
  }
  permitted = true
  pauseRead = undefined
  messageReads = 0
  stored = []
  api.rpc.mockImplementation(() => ({ abortSignal: async () => ({ data: permitted }) }))
  api.channel.mockImplementation(() => ({
    on(_type: string, options: { table: string }, handler: typeof emitInsert) {
      if (options.table === 'messages') emitInsert = handler
      return this
    },
    subscribe(fn: typeof subscribe) {
      subscribe = fn
      return this
    },
  }))
  api.from.mockImplementation((table: string) => {
    let ascending = true
    let rows = [...stored]
    let limit = Infinity
    return {
      select() {
        return this
      },
      eq() {
        return this
      },
      in() {
        return this
      },
      gte(_field: string, value: string) {
        rows = rows.filter((m) => m.created_at >= value)
        return this
      },
      or(expr: string) {
        const match = /id\.(lt|gt)\.([\d]+)\)/.exec(expr)
        if (!match) throw new Error('Expected a composite timestamp/ID cursor')
        rows = rows.filter((m) => (match[1] === 'lt' ? m.id < match[2] : m.id > match[2]))
        return this
      },
      order(_key: string, opt: { ascending: boolean }) {
        ascending = opt.ascending
        return this
      },
      limit(n: number) {
        limit = n
        return this
      },
      upsert: async () => ({ error: null }),
      async abortSignal() {
        if (table !== 'messages') return { data: [] }
        messageReads++
        // A response already in flight may arrive after a newer refresh or navigation.
        const pending = pauseRead
        pauseRead = undefined
        if (pending) await pending()
        rows.sort((a, b) => (ascending ? 1 : -1) * a.id.localeCompare(b.id))
        return { data: rows.slice(0, limit) }
      },
    }
  })
})
afterEach(cleanup)

const trigger = (reason: 'online' | 'subscribed' | 'visible') =>
  act(() => {
    if (reason === 'subscribed') subscribe('SUBSCRIBED')
    else if (reason === 'visible') document.dispatchEvent(new Event('visibilitychange'))
    else window.dispatchEvent(new Event('online'))
  })

test('joins missed pages to existing history, keeps the draft and deduplicates live echoes', async () => {
  stored = Array.from({ length: 51 }, (_, i) => message(i))
  const view = render(<ChatSheet auth={auth} intent={plan('one')} onClose={vi.fn()} />)
  await screen.findByText('Message 50')
  expect(screen.queryByText('Message 0')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Load older messages' }))
  await screen.findByText('Message 0')
  fireEvent.change(screen.getByRole('textbox', { name: 'Message' }), {
    target: { value: 'Unsent reply' },
  })
  stored.push(...Array.from({ length: 120 }, (_, i) => message(i + 51)))
  act(() => emitInsert({ new: message(170) }))
  trigger('subscribed')
  await screen.findByText('Message 51')
  expect(screen.getByText('Message 107')).toBeTruthy()
  expect(screen.getAllByText('Message 170')).toHaveLength(1)
  expect(screen.getByText('Message 0')).toBeTruthy()
  expect(screen.queryByRole('button', { name: 'Load older messages' })).toBeNull()
  view.rerender(
    <ChatSheet
      auth={{ ...auth, session: { ...auth.session! } }}
      intent={plan('one')}
      onClose={vi.fn()}
    />,
  )
  expect((screen.getByRole('textbox', { name: 'Message' }) as HTMLInputElement).value).toBe(
    'Unsent reply',
  )
  for (const [reason, id] of [
    ['online', 171],
    ['visible', 172],
  ] as const) {
    stored.push(message(id))
    trigger(reason)
    await screen.findByText('Message ' + id)
  }
})

test('revocation clears history and discards an outstanding read and late socket insert', async () => {
  stored = [message(1)]
  render(<ChatSheet auth={auth} intent={plan('one')} onClose={vi.fn()} />)
  await screen.findByText('Message 1')
  let release!: () => void
  pauseRead = () =>
    new Promise<void>((resolve) => {
      release = resolve
    })
  stored.push(message(2))
  trigger('online')
  await waitFor(() => expect(messageReads).toBe(2))
  permitted = false
  trigger('visible')
  await screen.findByText('You no longer have access to this chat.')
  await act(async () => {
    release()
    emitInsert({ new: message(3) })
  })
  expect(screen.queryByText('Message 1')).toBeNull()
  expect(screen.queryByText('Message 2')).toBeNull()
  expect(screen.queryByText('Message 3')).toBeNull()
  expect((screen.getByRole('textbox', { name: 'Message' }) as HTMLInputElement).disabled).toBe(true)
})

test('a late fetch from the previous conversation cannot populate the new one', async () => {
  let release!: () => void
  stored = [message(5)]
  pauseRead = () =>
    new Promise<void>((resolve) => {
      release = resolve
    })
  const view = render(<ChatSheet auth={auth} intent={plan('one')} onClose={vi.fn()} />)
  await waitFor(() => expect(messageReads).toBe(1))
  const staleInsert = emitInsert
  stored = [message(7)]
  view.rerender(<ChatSheet auth={auth} intent={plan('two')} onClose={vi.fn()} />)
  await screen.findByText('Message 7')
  await act(async () => {
    release()
    staleInsert({ new: message(6) })
  })
  expect(screen.queryByText('Message 5')).toBeNull()
  expect(screen.queryByText('Message 6')).toBeNull()
})

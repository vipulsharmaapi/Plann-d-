import Avatar from './Avatar'
import { mergeMessages, type Message } from '../lib/messages'
import { formatTimestamp } from '../lib/time'
import Sheet from './Sheet'
import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { Auth } from '../hooks/useAuth'
import { activityByKey, type Intent } from '../types'

interface Props {
  intent: Intent | null
  auth: Auth
  onClose: () => void
}

interface Sender {
  name: string
  emoji: string
  avatarUrl: string | null
}

// Make http(s) URLs clickable; split-with-capture alternates text/url parts.
// Only https?:// is linkified, so javascript: and friends stay inert text.
const URL_RE = /(https?:\/\/[^\s<>"']+)/g
const renderBody = (text: string) =>
  text.split(URL_RE).map((part, i) =>
    i % 2 === 1 ? (
      <a
        key={i}
        href={part}
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-2 break-all"
      >
        {part}
      </a>
    ) : (
      part
    ),
  )

export default function ChatSheet({ intent, auth, onClose }: Props) {
  const { session } = auth
  const planId = intent?.id
  const userId = session?.user.id
  const [messages, setMessages] = useState<Message[]>([])
  const [senders, setSenders] = useState<Map<string, Sender>>(new Map())
  const [reads, setReads] = useState<Map<string, string>>(new Map()) // user_id → last_read_at
  const [replyTo, setReplyTo] = useState<Message | null>(null)
  const [draft, setDraft] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const [hasOlder, setHasOlder] = useState(false)
  const [olderBusy, setOlderBusy] = useState(false)
  const [allowed, setAllowed] = useState(false)
  const [syncError, setSyncError] = useState<string | null>(null)
  const access = useRef<AbortController | null>(null)
  const skipScroll = useRef(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const loadSenders = useCallback(async (userIds: string[], signal: AbortSignal) => {
    if (userIds.length === 0 || signal.aborted) return
    const { data } = await supabase
      .from('profiles')
      .select('id, first_name, emoji, avatar_url')
      .in('id', userIds)
      .abortSignal(signal)
    if (signal.aborted) return
    setSenders((prev) => {
      const next = new Map(prev)
      for (const p of data ?? []) {
        next.set(p.id, {
          name: p.first_name || 'Someone',
          emoji: p.emoji ?? '🙋',
          avatarUrl: p.avatar_url ?? null,
        })
      }
      return next
    })
  }, [])

  // Advance my read cursor (also drives others' "Seen" indicators)
  const touchRead = useCallback(async () => {
    if (!planId || !userId || document.visibilityState !== 'visible') return
    await supabase.from('chat_reads').upsert({
      intent_id: planId,
      user_id: userId,
      last_read_at: new Date().toISOString(),
    })
  }, [planId, userId])

  useEffect(() => {
    if (!planId || !userId) return
    const room = new AbortController()
    access.current = room
    let sync: AbortController | undefined
    let permitted = false
    let initialized = false
    // Only completed database reads advance this point. WebSocket inserts or local sends
    // can arrive beyond a disconnected interval that still needs to be fetched.
    let watermark: string | null = null
    const fetchedIds = new Set<string>()
    setLoading(true)
    setAllowed(false)
    setBusy(false)
    setOlderBusy(false)
    setHasOlder(false)
    setDraft('')
    setMessages([])
    setSenders(new Map())
    setReads(new Map())
    setReplyTo(null)
    setError(null)
    setSyncError(null)

    async function reconcile() {
      if (room.signal.aborted || document.visibilityState === 'hidden') return
      sync?.abort()
      const request = new AbortController()
      sync = request
      const { signal } = request
      try {
        const membership = await supabase
          .rpc('is_intent_participant', {
            p_intent_id: planId,
            p_user: userId,
          })
          .abortSignal(signal)
        if (signal.aborted) return
        if (membership.error) throw membership.error
        if (!membership.data) {
          room.abort()
          setAllowed(false)
          setHasOlder(false)
          setMessages([])
          setReplyTo(null)
          setReads(new Map())
          setSenders(new Map())
          setDraft('')
          setError('You no longer have access to this chat.')
          setSyncError(null)
          setLoading(false)
          return
        }
        permitted = true
        setAllowed(true)
        const firstLoad = !initialized
        const incoming: Message[] = []
        let cursor: Message | undefined
        while (!signal.aborted) {
          let query = supabase
            .from('messages')
            .select('id,user_id,body,created_at,reply_to')
            .eq('intent_id', planId)
          if (cursor) {
            query = query.or(
              `created_at.gt.${cursor.created_at},and(created_at.eq.${cursor.created_at},id.gt.${cursor.id})`,
            )
          } else if (watermark) {
            // Include ties on the previous timestamp; mergeMessages deduplicates IDs.
            query = query.gte('created_at', watermark)
          }
          const { data, error } = await query
            .order('created_at', { ascending: !firstLoad })
            .order('id', { ascending: !firstLoad })
            .limit(50)
            .abortSignal(signal)
          if (signal.aborted) return
          if (error) throw error
          const page = (data ?? []) as Message[]
          incoming.push(...page)
          if (firstLoad || page.length < 50) break
          cursor = page[page.length - 1]
        }
        if (signal.aborted) return
        if (firstLoad) setHasOlder(incoming.length === 50)
        const newest = firstLoad ? incoming[0] : incoming.at(-1)
        if (newest) watermark = newest.created_at
        initialized = true
        setSyncError(null)
        setLoading(false)
        const added = incoming.filter((row) => !fetchedIds.has(row.id))
        if (added.length) {
          for (const row of added) fetchedIds.add(row.id)
          setMessages((previous) => mergeMessages(previous, added))
          void loadSenders([...new Set(added.map((row) => row.user_id))], room.signal)
          void touchRead()
        }
        const { data: readRows } = await supabase
          .from('chat_reads')
          .select('user_id,last_read_at')
          .eq('intent_id', planId)
          .abortSignal(signal)
        if (signal.aborted || !readRows) return
        if (firstLoad)
          void loadSenders(
            readRows.map((row) => row.user_id),
            room.signal,
          )
        setReads((previous) => {
          const next = new Map(previous)
          for (const row of readRows) {
            if ((next.get(row.user_id) ?? '') < row.last_read_at)
              next.set(row.user_id, row.last_read_at)
          }
          return next
        })
      } catch {
        if (!signal.aborted) {
          setSyncError('Could not refresh messages. Check your connection.')
          setLoading(false)
        }
      }
    }

    const channel = supabase
      .channel(`chat-${planId}` + '-' + crypto.randomUUID())
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `intent_id=eq.${planId}`,
        },
        (payload) => {
          if (!permitted || room.signal.aborted) return
          const msg = payload.new as Message
          setMessages((prev) => mergeMessages(prev, [msg]))
          loadSenders([msg.user_id], room.signal)
          touchRead()
        },
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'chat_reads',
          filter: `intent_id=eq.${planId}`,
        },
        (payload) => {
          if (!permitted || room.signal.aborted) return
          const row = payload.new as { user_id?: string; last_read_at?: string }
          if (row.user_id && row.last_read_at) {
            setReads((prev) => new Map(prev).set(row.user_id!, row.last_read_at!))
          }
        },
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') void reconcile()
      })
    void reconcile()
    const timer = setInterval(reconcile, 30000)
    window.addEventListener('online', reconcile)
    window.addEventListener('focus', reconcile)
    document.addEventListener('visibilitychange', reconcile)
    return () => {
      room.abort()
      sync?.abort()
      clearInterval(timer)
      window.removeEventListener('online', reconcile)
      window.removeEventListener('focus', reconcile)
      document.removeEventListener('visibilitychange', reconcile)
      supabase.removeChannel(channel)
    }
  }, [planId, userId, loadSenders, touchRead])

  useEffect(() => {
    if (skipScroll.current) {
      skipScroll.current = false
      return
    }
    bottomRef.current?.scrollIntoView({ behavior: 'instant' })
  }, [messages])

  if (!intent || !session) return null

  const loadOlder = async () => {
    const oldest = messages[0]
    const signal = access.current?.signal
    if (!signal || signal.aborted || !allowed || !oldest || olderBusy) return
    setOlderBusy(true)
    const height = scrollRef.current?.scrollHeight ?? 0
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('id,user_id,body,created_at,reply_to')
        .eq('intent_id', intent.id)
        .or(
          `created_at.lt.${oldest.created_at},and(created_at.eq.${oldest.created_at},id.lt.${oldest.id})`,
        )
        .order('created_at', { ascending: false })
        .order('id', { ascending: false })
        .limit(50)
        .abortSignal(signal)
      if (signal.aborted) return
      if (error) throw error
      const older = (data ?? []) as Message[]
      skipScroll.current = true
      setMessages((prev) => mergeMessages(prev, older))
      setHasOlder(older.length === 50)
      loadSenders([...new Set(older.map((m) => m.user_id))], signal)
      requestAnimationFrame(() => {
        if (!signal.aborted && scrollRef.current)
          scrollRef.current.scrollTop += scrollRef.current.scrollHeight - height
      })
    } catch (e) {
      if (!signal.aborted)
        setError((e as { message?: string }).message ?? 'Could not load older messages.')
    } finally {
      if (!signal.aborted) setOlderBusy(false)
    }
  }
  const send = async () => {
    const body = draft.trim()
    const signal = access.current?.signal
    if (!signal || signal.aborted || !body || busy || !allowed) return
    setBusy(true)
    setError(null)
    const reply = replyTo
    try {
      const { data, error } = await supabase
        .from('messages')
        .insert({
          intent_id: intent.id,
          user_id: session.user.id,
          body,
          reply_to: reply?.id ?? null,
        })
        .select('id,user_id,body,created_at,reply_to')
        .single()
      if (signal.aborted) return
      if (error) throw error
      setDraft('')
      setReplyTo(null)
      setMessages((prev) => mergeMessages(prev, [data as Message]))
      touchRead()
    } catch (e) {
      if (!signal.aborted)
        setError(
          (e as { message?: string }).message ?? 'Could not send. Your message is still here.',
        )
    } finally {
      if (!signal.aborted) {
        setBusy(false)
        inputRef.current?.focus()
      }
    }
  }

  const startReply = (m: Message) => {
    setReplyTo(m)
    inputRef.current?.focus()
  }

  const activity = activityByKey(intent.activity)
  const senderName = (userId: string) =>
    userId === session.user.id ? 'You' : (senders.get(userId)?.name ?? '…')

  // "Seen" goes under my LAST message that others have read past
  const lastMineId = [...messages].reverse().find((m) => m.user_id === session.user.id)?.id
  const seenNamesFor = (m: Message): string[] =>
    [...reads.entries()]
      .filter(([uid, at]) => uid !== session.user.id && at >= m.created_at)
      .map(([uid]) => senders.get(uid)?.name ?? 'Someone')

  const quotedOf = (m: Message): Message | undefined =>
    m.reply_to ? messages.find((x) => x.id === m.reply_to) : undefined

  return (
    <Sheet title="Group chat" onClose={onClose}>
      <div className="chat-panel relative w-full bg-white flex flex-col">
        <div className="px-5 pt-4 pb-3 border-b border-gray-100 flex items-center gap-3">
          <span className="text-2xl">{activity.emoji}</span>
          <div className="min-w-0 flex-1">
            <p className="font-bold text-gray-900 truncate">{intent.title}</p>
            <p className="text-xs text-gray-500">Group chat · poster + accepted joiners</p>
          </div>
          <button onClick={onClose} className="text-gray-400 text-xl px-2" aria-label="Close chat">
            ✕
          </button>
        </div>

        <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto px-4 py-3 space-y-3">
          {loading && (
            <p role="status" className="text-sm text-center">
              Loading messages…
            </p>
          )}
          {hasOlder && (
            <button disabled={olderBusy} className="secondary w-full text-xs" onClick={loadOlder}>
              {olderBusy ? 'Loading…' : 'Load older messages'}
            </button>
          )}
          {messages.length === 0 && !loading && !error && !syncError && (
            <p className="text-center text-sm text-gray-400 pt-10">No messages yet.</p>
          )}
          {messages.map((m) => {
            const mine = m.user_id === session.user.id
            const sender = senders.get(m.user_id)
            const quoted = quotedOf(m)
            const seenNames = m.id === lastMineId ? seenNamesFor(m) : []
            return (
              <div key={m.id} className={`group flex ${mine ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] ${mine ? 'text-right' : ''}`}>
                  {!mine && (
                    <p className="text-xs text-gray-600 mb-1 px-1 flex items-center gap-2">
                      <Avatar
                        userId={m.user_id}
                        name={sender?.name}
                        url={sender?.avatarUrl}
                        emoji={sender?.emoji}
                        size={28}
                      />{' '}
                      {sender?.name ?? 'Member'}
                    </p>
                  )}
                  <div className={`flex items-end gap-1.5 ${mine ? 'flex-row-reverse' : ''}`}>
                    <div
                      className={`inline-block rounded-2xl px-3.5 py-2 text-sm break-words text-left ${
                        mine
                          ? 'bg-gray-900 text-white rounded-br-md'
                          : 'bg-gray-100 text-gray-900 rounded-bl-md'
                      }`}
                    >
                      {quoted !== undefined || m.reply_to ? (
                        <div
                          className={`mb-1.5 border-l-2 pl-2 text-xs rounded-sm ${
                            mine ? 'border-gray-500 text-gray-300' : 'border-gray-300 text-gray-500'
                          }`}
                        >
                          <span className="font-semibold">
                            {quoted ? senderName(quoted.user_id) : 'Earlier message'}
                          </span>
                          {quoted && (
                            <span className="block truncate max-w-[220px]">{quoted.body}</span>
                          )}
                        </div>
                      ) : null}
                      {renderBody(m.body)}
                    </div>
                    <button
                      onClick={() => startReply(m)}
                      className="opacity-100 text-gray-400 hover:text-gray-600 text-sm shrink-0 pb-1"
                      aria-label={`Reply to ${senderName(m.user_id)}`}
                    >
                      ↩
                    </button>
                  </div>
                  <p className="text-[10px] text-gray-300 mt-0.5 px-1">
                    {formatTimestamp(m.created_at)} IST
                    {seenNames.length > 0 && (
                      <span className="text-blue-400 font-semibold">
                        {' '}
                        · ✓✓ Seen
                        {seenNames.length > 1 ? ` by ${seenNames.length}` : ` by ${seenNames[0]}`}
                      </span>
                    )}
                  </p>
                </div>
              </div>
            )
          })}
          <div ref={bottomRef} />
        </div>

        {(error || syncError) && (
          <p role="alert" className="px-5 pb-1 text-xs text-red-600">
            {error || syncError}
          </p>
        )}

        {replyTo && (
          <div className="mx-3 mb-1 flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-xs">
            <span className="text-gray-400">↩</span>
            <span className="flex-1 min-w-0 truncate text-gray-600">
              <span className="font-semibold">{senderName(replyTo.user_id)}:</span> {replyTo.body}
            </span>
            <button
              onClick={() => setReplyTo(null)}
              className="text-gray-400 px-1"
              aria-label="Cancel reply"
            >
              ✕
            </button>
          </div>
        )}

        <div
          className="p-3 border-t border-gray-100 flex gap-2"
          style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
        >
          <input
            aria-label="Message"
            disabled={busy || !allowed}
            ref={inputRef}
            className="min-w-0 flex-1 rounded-xl border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-gray-900"
            placeholder={replyTo ? `Reply to ${senderName(replyTo.user_id)}…` : 'Message…'}
            value={draft}
            maxLength={1000}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
          />
          <button
            onClick={send}
            disabled={!draft.trim() || busy || !allowed}
            className="bg-gray-900 text-white rounded-xl px-4 font-semibold text-sm disabled:opacity-40"
          >
            {busy ? 'Sending…' : 'Send'}
          </button>
        </div>
      </div>
    </Sheet>
  )
}

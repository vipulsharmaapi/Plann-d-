import { useEffect, useRef, useState } from 'react'
import {
  GOOGLE_FRAME_ORIGIN,
  GOOGLE_FRAME_URL,
  MESSAGE_TYPE,
  type FrameEvent,
  type FrameView,
} from './googleFrame'

export default function HostedGoogleMap({
  view,
  title,
  onAction,
}: {
  view: FrameView
  title: string
  onAction: (event: FrameEvent) => void
}) {
  const frame = useRef<HTMLIFrameElement>(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [height, setHeight] = useState(460)
  const callback = useRef(onAction)
  useEffect(() => {
    callback.current = onAction
  }, [onAction])
  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (
        event.origin !== GOOGLE_FRAME_ORIGIN ||
        event.source !== frame.current?.contentWindow ||
        event.data?.type !== MESSAGE_TYPE
      )
        return
      if (event.data.ready === true) {
        setReady(true)
        setFailed(false)
      } else if (event.data.event?.action === 'height') {
        const pixels = event.data.event.pixels
        if (Number.isFinite(pixels)) setHeight(Math.min(1600, Math.max(280, pixels)))
      } else if (event.data.event?.action) callback.current(event.data.event)
    }
    window.addEventListener('message', receive)
    return () => window.removeEventListener('message', receive)
  }, [])
  useEffect(() => {
    if (ready || failed) return
    const timer = setTimeout(() => setFailed(true), 15000)
    return () => clearTimeout(timer)
  }, [ready, failed, attempt])
  useEffect(() => {
    if (ready)
      frame.current?.contentWindow?.postMessage({ type: MESSAGE_TYPE, view }, GOOGLE_FRAME_ORIGIN)
  }, [ready, view])
  return (
    <>
      {!ready && !failed && <p role="status">Loading Google Maps…</p>}
      {failed && (
        <div role="alert">
          <p>Google Maps couldn’t load.</p>
          <button
            type="button"
            className="secondary"
            onClick={() => {
              setReady(false)
              setFailed(false)
              setAttempt((a) => a + 1)
            }}
          >
            Retry map
          </button>
        </div>
      )}
      {!failed && (
        <iframe
          key={attempt}
          ref={frame}
          title={title}
          src={GOOGLE_FRAME_URL}
          sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
          className={view.kind === 'plans' ? 'map-panel android-map-frame' : 'android-map-frame'}
          style={{
            display: 'block',
            width: '100%',
            border: 0,
            ...(view.kind === 'plans' ? {} : { height: view.kind === 'pin' ? 238 : height }),
          }}
          onError={() => setFailed(true)}
        />
      )}
    </>
  )
}

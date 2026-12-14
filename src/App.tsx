import { isAndroidApp, isPlanId } from './lib/platform'
import { readPendingAuth, rememberPendingAuth } from './lib/authFlow'
import { navigate, useUrlParams, readAuthIntent, rememberAuthIntent } from './lib/navigation'
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { CalendarDays, Compass, Download, Inbox, MapPin, Plus, X } from 'lucide-react'
import Avatar from './components/Avatar'
import Explore from './components/Explore'
import MyPlans from './components/MyPlans'
import NotificationsSheet from './components/NotificationsSheet'
import PlanDetail from './components/PlanDetail'
import { useSavedPlans } from './hooks/useSavedPlans'
import JoinSection from './components/JoinSection'
import { useAuth } from './hooks/useAuth'
import { INTENT_COLUMNS, rowToIntent, useIntents, type IntentRow } from './hooks/useIntents'
import { useNotifications, type AppNotification } from './hooks/useNotifications'
import { supabase } from './lib/supabase'
import type { LatLng } from './lib/geo'
import { ACTIVITIES, humanDay, type Intent, type ActivityKey, type VenueDraft } from './types'
const JaipurMap = lazy(() => import('./components/JaipurMap'))
const AuthSheet = lazy(() => import('./components/AuthSheet'))
const PostSheet = lazy(() => import('./components/PostSheet'))
const ProfileSheet = lazy(() => import('./components/ProfileSheet'))
const ProfilePeek = lazy(() => import('./components/ProfilePeek'))
const ChatSheet = lazy(() => import('./components/ChatSheet'))
const HelpSheet = lazy(() => import('./components/HelpSheet'))
type View = 'explore' | 'map' | 'plans' | 'inbox'
export default function App() {
  const auth = useAuth(),
    { intents, source, refresh } = useIntents(auth.session?.user.id),
    notifications = useNotifications(auth.session)
  const saved = useSavedPlans(auth.session?.user.id)
  const route = useUrlParams()
  const view = (
    ['map', 'plans', 'inbox'].includes(route.get('view') ?? '') ? route.get('view') : 'explore'
  ) as View
  const activity = ACTIVITIES.find((a) => a.key === route.get('activity'))?.key ?? null
  const setActivity = (value: ActivityKey | null) =>
    navigate({ activity: value, p: null }, 'replace')
  const [selected, setSelected] = useState<Intent | null>(null)
  const scrollPositions = useRef<Record<string, number>>({})
  const previousView = useRef(view)
  function setView(next: View) {
    scrollPositions.current[view] = window.scrollY
    navigate({ view: next === 'explore' ? null : next, p: null })
  }
  useEffect(() => {
    if (previousView.current !== view) {
      previousView.current = view
      requestAnimationFrame(() => window.scrollTo(0, scrollPositions.current[view] ?? 0))
    }
  }, [view])
  const [authOpen, setAuthOpen] = useState(false),
    [postOpen, setPostOpen] = useState(false),
    [profileOpen, setProfileOpen] = useState(false),
    [helpOpen, setHelpOpen] = useState(false)
  const [editing, setEditing] = useState<Intent | null>(null),
    [template, setTemplate] = useState<Intent | null>(null),
    [venuePrefill, setVenuePrefill] = useState<VenueDraft | null>(
      () => readAuthIntent()?.venue ?? null,
    ),
    [peek, setPeek] = useState<string | null>(null),
    [chat, setChat] = useState<Intent | null>(null)
  const [userLoc, setUserLoc] = useState<LatLng | null>(null),
    [locating, setLocating] = useState(false),
    [notice, setNotice] = useState(''),
    [linkLoading, setLinkLoading] = useState(false)
  const [afterAuth, setAfterAuth] = useState<'post' | 'plan' | null>(
    () => readAuthIntent()?.action ?? null,
  )
  const [recoverAuth, setRecoverAuth] = useState(false)
  const [resumeSession, setResumeSession] = useState(false)
  useEffect(() => {
    if (!isAndroidApp()) return
    let active = true
    let stop: (() => void) | undefined
    function enterPlan(id: string) {
      const intent = readAuthIntent()
      if (intent?.planId !== id) {
        rememberAuthIntent(null)
        setAfterAuth(null)
        setAuthOpen(false)
        setRecoverAuth(false)
        setResumeSession(false)
      }
      setPostOpen(false)
      setProfileOpen(false)
      setHelpOpen(false)
      setChat(null)
      setPeek(null)
      setNotice('')
      navigate({ p: id, view: null, browse: null }, 'push', { planndPlan: true })
    }
    function launch(id: string | null) {
      const intent = readAuthIntent()
      const planId = id ?? intent?.planId
      if (planId) enterPlan(planId)
      if ((!id || id === intent?.planId) && (intent || readPendingAuth())) {
        setRecoverAuth(true)
      }
    }
    void import('./lib/androidNavigation').then(({ listenToAndroidNavigation }) => {
      if (active) stop = listenToAndroidNavigation(launch, enterPlan)
    })
    return () => {
      active = false
      stop?.()
    }
  }, [])
  useEffect(() => {
    if (!recoverAuth || auth.loading) return
    setResumeSession(!!auth.session)
    setAuthOpen(true)
    setRecoverAuth(false)
  }, [recoverAuth, auth.loading, auth.session])
  const [planKey, setPlanKey] = useState(0)
  const planReturn = useRef<{ scroll: number; focus: HTMLElement | null } | null>(null)
  const openPlan = useCallback((intent: Intent) => {
    if (!new URLSearchParams(location.search).get('p')) {
      planReturn.current = {
        scroll: window.scrollY,
        focus: document.activeElement instanceof HTMLElement ? document.activeElement : null,
      }
    }
    setSelected(intent)
    setNotice('')
    navigate({ p: intent.id }, 'push', { planndPlan: true })
  }, [])
  function goHome() {
    navigate({ view: null, browse: null, p: null, pin: null })
    window.scrollTo(0, 0)
  }
  function closePlan() {
    if (history.state?.planndPlan) history.back()
    else navigate({ p: null }, 'replace')
  }
  const fetchPlan = useCallback(async (id: string) => {
    setLinkLoading(true)
    try {
      if (!isPlanId(id)) {
        setNotice('This plan link is invalid. Browse upcoming plans below.')
        return null
      }
      const { data, error } = await supabase
        .from('intents')
        .select(INTENT_COLUMNS)
        .eq('id', id)
        .maybeSingle()
      if (error) throw error
      if (!data) {
        setNotice('This plan is no longer available. Browse upcoming plans below.')
        return null
      }
      const intent = rowToIntent(data as IntentRow)
      return intent
    } catch {
      setNotice('Couldn’t open this plan. Check your connection and try the link again.')
      return null
    } finally {
      setLinkLoading(false)
    }
  }, [])
  const routePlan = route.get('p')
  useEffect(() => {
    let active = true
    if (!routePlan) setSelected(null)
    else if (selected?.id !== routePlan) {
      setSelected(null)
      void fetchPlan(routePlan).then((plan) => {
        if (active && plan) setSelected(plan)
      })
    }
    return () => {
      active = false
    }
  }, [routePlan, fetchPlan, selected?.id])
  useEffect(() => {
    setSelected((previous) =>
      previous ? (intents.find((i) => i.id === previous.id) ?? previous) : null,
    )
  }, [intents])
  const detailPlanId = selected?.id
  const detailWasOpen = useRef(false)
  useEffect(() => {
    if (detailPlanId && routePlan) {
      detailWasOpen.current = true
      requestAnimationFrame(() => {
        window.scrollTo(0, 0)
        document.querySelector<HTMLElement>('.plan-detail-page h1')?.focus({ preventScroll: true })
      })
    } else if (!routePlan && detailWasOpen.current) {
      detailWasOpen.current = false
      requestAnimationFrame(() => {
        window.scrollTo(0, planReturn.current?.scroll ?? 0)
        planReturn.current?.focus?.focus({ preventScroll: true })
      })
    }
  }, [detailPlanId, routePlan])
  const selectedId = selected?.id
  useEffect(() => {
    if (!selectedId) return
    const channel = supabase
      .channel('open-plan-' + selectedId + '-' + crypto.randomUUID())
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'intents', filter: `id=eq.${selectedId}` },
        (payload) => setSelected(rowToIntent(payload.new as IntentRow)),
      )
      .subscribe()
    return () => {
      supabase.removeChannel(channel)
    }
  }, [selectedId])
  useEffect(() => {
    document.title = selected
      ? `${selected.title} · ${humanDay(selected.date)} | Plann’d`
      : 'Plann’d | Plans in Jaipur'
  }, [selected])
  useEffect(() => {
    if (
      chat &&
      notifications.items.some(
        (n) => n.intent_id === chat.id && n.type === 'chat_message' && !n.read_at,
      )
    )
      void notifications.markChatRead(chat.id)
  }, [chat, notifications])
  function signIn(action?: 'post' | 'plan') {
    setAfterAuth(action ?? readAuthIntent()?.action ?? null)
    if (action) rememberAuthIntent(action, action === 'post' ? venuePrefill : null)
    setAuthOpen(true)
  }
  function post() {
    setEditing(null)
    setTemplate(null)
    setVenuePrefill(null)
    if (auth.session) setPostOpen(true)
    else {
      setAfterAuth('post')
      rememberAuthIntent('post')
      setAuthOpen(true)
    }
  }
  function postAtVenue(draft: VenueDraft) {
    setEditing(null)
    setTemplate(null)
    setVenuePrefill(draft)
    if (auth.session) setPostOpen(true)
    else {
      setAfterAuth('post')
      rememberAuthIntent('post', draft)
      setAuthOpen(true)
    }
  }
  function closeAuth() {
    setAuthOpen(false)
    if (isAndroidApp()) {
      setResumeSession(false)
      setAfterAuth(null)
      rememberAuthIntent(null)
      rememberPendingAuth(null)
    }
  }
  function signedIn() {
    setResumeSession(false)
    setAuthOpen(false)
    if (afterAuth === 'post') setPostOpen(true)
    if (afterAuth === 'plan')
      setNotice('You’re signed in. Review the plan, then send your join request.')
    setAfterAuth(null)
    rememberAuthIntent(null)
  }
  function locate() {
    if (!navigator.geolocation) {
      setNotice('Location isn’t available here. Search by venue or neighbourhood.')
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setUserLoc({ lat: p.coords.latitude, lng: p.coords.longitude })
        setLocating(false)
        setNotice('Plans are now sorted by distance from you.')
      },
      () => {
        setLocating(false)
        setNotice(
          'Couldn’t get your location. You can search by venue or neighbourhood. When ready, allow location in your browser settings.',
        )
      },
      { timeout: 10000, maximumAge: 120000, enableHighAccuracy: false },
    )
  }
  async function openNotification(n: AppNotification) {
    await notifications.markRead(n.id)
    if (n.intent_id) {
      const i = await fetchPlan(n.intent_id)
      if (i && n.type === 'chat_message' && i.status !== 'cancelled') {
        setSelected(null)
        navigate({ p: null }, 'replace')
        setChat(i)
      } else if (i) openPlan(i)
    }
  }
  const mapIntents = intents.filter((i) => !activity || i.activity === activity)
  const nav = [
    { key: 'explore' as View, label: 'Explore', icon: Compass },
    { key: 'plans' as View, label: 'My plans', icon: CalendarDays },
    { key: 'inbox' as View, label: 'Inbox', icon: Inbox },
  ]
  function renderPlan(intent: Intent, onBack?: () => void) {
    return (
      <PlanDetail
        intent={intent}
        saved={saved}
        onBack={onBack}
        onSave={() => {
          if (auth.session) void saved.toggle(intent.id)
          else {
            openPlan(intent)
            signIn()
          }
        }}
      >
        <JoinSection
          key={intent.id}
          intent={intent}
          auth={auth}
          onRequestAuth={() => {
            openPlan(intent)
            signIn('plan')
          }}
          onEdit={(i) => {
            setEditing(i)
            setTemplate(null)
            setPostOpen(true)
          }}
          onViewProfile={setPeek}
          onOpenChat={setChat}
        />
      </PlanDetail>
    )
  }
  return (
    <div className="app-shell min-h-dvh flex flex-col">
      <a className="sr-only focus:not-sr-only focus:p-3 focus:bg-white" href="#main-content">
        Skip to content
      </a>
      <header className="site-header">
        <div className="header-inner">
          <button className="wordmark" onClick={goHome} aria-label="Plann’d home">
            Plann’d
          </button>
          <button
            className="location"
            onClick={locate}
            disabled={locating}
            aria-label={locating ? 'Finding your location' : 'Use my location'}
          >
            <MapPin size={18} />
            <span>Jaipur</span>
          </button>
          <nav className="desktop-nav" aria-label="Main navigation">
            {nav.map((n) => (
              <button
                key={n.key}
                className={view === n.key ? 'active' : ''}
                aria-current={view === n.key ? 'page' : undefined}
                onClick={() => setView(n.key)}
              >
                <n.icon size={20} strokeWidth={1.7} />
                {n.label}
                {n.key === 'inbox' && notifications.unread > 0 && (
                  <span className="nav-dot" aria-label={`${notifications.unread} unread updates`} />
                )}
              </button>
            ))}
          </nav>
          <div className="header-actions">
            {!isAndroidApp() && (
              <a
                className="android-download-link"
                href="/android/"
                aria-label="Get app for Android"
                title="Download Android app"
              >
                <Download size={17} aria-hidden="true" />
                <span>Get app</span>
              </a>
            )}
            <button className="post-button" onClick={post}>
              <Plus size={20} />
              <span>Post a plan</span>
            </button>
            {auth.session ? (
              <button
                className="profile-button"
                aria-label="Your profile"
                onClick={() => setProfileOpen(true)}
              >
                <Avatar
                  userId={auth.session.user.id}
                  name={auth.firstName}
                  url={auth.avatarUrl}
                  emoji={auth.emoji}
                  size={42}
                />
              </button>
            ) : auth.loading ? (
              <span className="avatar-loading" role="status" aria-label="Loading account" />
            ) : (
              <button className="header-signin" onClick={() => signIn()}>
                Sign in
              </button>
            )}
          </div>
        </div>
      </header>
      {notice && (
        <div
          role="status"
          className="bg-brand-50 px-4 sm:px-8 py-3 flex items-center gap-3 text-sm"
        >
          <p className="flex-1 max-w-5xl mx-auto">{notice}</p>
          <button onClick={() => setNotice('')} aria-label="Dismiss notice" className="px-3">
            <X size={18} />
          </button>
        </div>
      )}
      <main id="main-content" className="flex-1 min-w-0">
        {selected && routePlan && (
          <div className="plan-detail-page">{renderPlan(selected, closePlan)}</div>
        )}
        <div hidden={!!selected && !!routePlan}>
          <div hidden={view !== 'explore'}>
            <Explore
              intents={intents}
              source={source}
              onOpen={openPlan}
              onPost={post}
              onRetry={refresh}
              userLoc={userLoc}
              onRequestLocation={locate}
              activity={activity}
              onActivity={setActivity}
              onVenuePost={postAtVenue}
              selectedId={selected?.id}
            />
          </div>
          {view === 'plans' && (
            <MyPlans
              key={`${planKey}-${auth.session?.user.id ?? 'guest'}`}
              userId={auth.session?.user.id}
              sessionLoading={auth.loading}
              onExplore={() => setView('explore')}
              onSignIn={() => signIn()}
              saved={saved}
              onOpen={openPlan}
              onPost={post}
            />
          )}
          {view === 'inbox' && (
            <NotificationsSheet
              items={notifications.items}
              state={notifications.state}
              signedIn={!!auth.session}
              sessionLoading={auth.loading}
              onExplore={() => setView('explore')}
              onSignIn={() => signIn()}
              onOpenNotification={openNotification}
              onRetry={notifications.refresh}
              onMarkAll={notifications.markAllRead}
            />
          )}
          {view === 'map' && (
            <section className="relative h-[calc(100dvh-148px)] sm:h-[calc(100dvh-120px)] min-h-[480px]">
              <Suspense
                fallback={
                  <p role="status" className="p-8">
                    Loading the map…
                  </p>
                }
              >
                <JaipurMap
                  plans={mapIntents}
                  selected={selected ?? undefined}
                  onSelect={openPlan}
                  onDetails={openPlan}
                />
              </Suspense>
              <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-3 pointer-events-none">
                <p className="bg-white shadow rounded-xl px-4 py-3 text-sm font-semibold pointer-events-auto">
                  {source === 'loading'
                    ? 'Loading plans…'
                    : source === 'error'
                      ? 'Plans could not be refreshed'
                      : `${mapIntents.length} upcoming ${mapIntents.length === 1 ? 'plan' : 'plans'}`}
                </p>
                <button className="primary pointer-events-auto" onClick={post}>
                  <Plus size={18} />
                  Post
                </button>
              </div>
              {mapIntents.length === 0 && source === 'live' && (
                <div className="absolute bottom-6 left-4 right-4 max-w-md mx-auto bg-white rounded-2xl shadow-lg p-5 text-center">
                  <h1 className="font-bold text-lg">No upcoming plans yet</h1>
                  <p className="text-sm text-gray-600 mt-2 mb-4">
                    Choose a public spot and get the first plan started.
                  </p>
                  <button className="primary" onClick={post}>
                    Post a plan
                  </button>
                </div>
              )}
            </section>
          )}
        </div>
      </main>
      <footer className="page-footer">
        <span className="wordmark">Plann’d</span>
        {!isAndroidApp() && (
          <a href="/android/">
            <Download size={16} /> Download Android app
          </a>
        )}
        <button onClick={() => setHelpOpen(true)}>Help, privacy &amp; safety</button>
      </footer>
      <nav className="mobile-nav" aria-label="Mobile navigation">
        {nav.map((n) => (
          <button
            key={n.key}
            className={view === n.key ? 'active' : ''}
            aria-current={view === n.key ? 'page' : undefined}
            onClick={() => setView(n.key)}
          >
            <n.icon size={22} strokeWidth={1.7} />
            {n.label}
            {n.key === 'inbox' && notifications.unread > 0 && (
              <span className="mobile-unread">
                {notifications.unread > 9 ? '9+' : notifications.unread}
              </span>
            )}
          </button>
        ))}
        <button onClick={post}>
          <Plus size={22} />
          Post a plan
        </button>
      </nav>
      {linkLoading && (
        <div
          role="status"
          className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-white rounded-xl shadow p-4 z-30"
        >
          Opening plan…
        </div>
      )}
      <Suspense
        fallback={
          <div
            role="status"
            className="fixed inset-x-4 bottom-24 bg-white p-4 shadow-xl rounded-xl z-40"
          >
            Loading…
          </div>
        }
      >
        {authOpen && (
          <AuthSheet
            auth={auth}
            open
            context={
              afterAuth === 'plan' && selected
                ? `Sign in to request a place in “${selected.title}”.`
                : venuePrefill
                  ? `Sign in to plan at ${venuePrefill.venueName}.`
                  : undefined
            }
            resumeSession={resumeSession}
            onClose={closeAuth}
            onSignedIn={signedIn}
            onHelp={() => setHelpOpen(true)}
          />
        )}
        {postOpen && (
          <PostSheet
            open
            session={auth.session}
            firstName={auth.firstName}
            editing={editing}
            template={template}
            venuePrefill={venuePrefill}
            onClose={() => setPostOpen(false)}
            onPosted={() => {
              setPostOpen(false)
              setSelected(null)
              rememberAuthIntent(null)
              refresh()
              setPlanKey((k) => k + 1)
              setView('plans')
              setNotice(
                editing
                  ? 'Your plan has been updated. Members receive an inbox update.'
                  : 'Your plan is posted. Requests will appear in My plans.',
              )
            }}
          />
        )}
        {profileOpen && (
          <ProfileSheet
            key={auth.session?.user.id}
            auth={auth}
            open
            onClose={() => setProfileOpen(false)}
            onViewIntent={(i) => {
              setProfileOpen(false)
              openPlan(i)
            }}
            onRepost={(i) => {
              setProfileOpen(false)
              setEditing(null)
              setTemplate(i)
              setVenuePrefill(null)
              setPostOpen(true)
            }}
          />
        )}
        {peek && <ProfilePeek userId={peek} onClose={() => setPeek(null)} />}
        {chat && (
          <ChatSheet
            key={`${chat.id}-${auth.session?.user.id}`}
            intent={chat}
            auth={auth}
            onClose={() => setChat(null)}
          />
        )}
        {helpOpen && (
          <HelpSheet userId={auth.session?.user.id} onClose={() => setHelpOpen(false)} />
        )}
      </Suspense>
    </div>
  )
}

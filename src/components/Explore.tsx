import { lazy, Suspense, useEffect, useRef, useMemo, useState } from 'react'
import { navigate, useUrlValue } from '../lib/navigation'
import { matchesPlan } from '../lib/planDiscovery'
import { groups, planGroup, matchesDay } from '../lib/discovery'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CalendarPlus,
  Search,
  SlidersHorizontal,
  X,
  List,
  Map,
  MapPin,
  ChevronDown,
  Plus,
} from 'lucide-react'
import PlanRow from './PlanRow'
import PlanCard from './PlanCard'
import type { IntentSource } from '../hooks/useIntents'
import { haversineKm, type LatLng } from '../lib/geo'
import { ACTIVITIES, type Intent, type ActivityKey, type VenueDraft } from '../types'
const venueIdeas = [
  { key: 'coffee', label: 'Cafés', photo: 'cafe' },
  { key: 'badminton', label: 'Badminton courts', photo: 'badminton' },
  { key: 'boardgames', label: 'Board game cafés', photo: 'games' },
] as const

const JaipurMap = lazy(() => import('./JaipurMap'))
const VenueDiscovery = lazy(() => import('./VenueDiscovery'))
const VenueSearch = lazy(() => import('./VenueSearch'))
function usePlanFilter(key: string, fallback = '') {
  const [value] = useUrlValue(key, fallback)
  return [value, (next: string) => navigate({ [key]: next || null, p: null }, 'replace')] as const
}
export default function Explore({
  intents,
  source,
  onOpen,
  onPost,
  onRetry,
  userLoc,
  onRequestLocation,
  activity,
  onActivity,
  onVenuePost,
  selectedId,
}: {
  intents: Intent[]
  source: IntentSource
  onOpen: (i: Intent) => void
  onPost: () => void
  onRetry: () => void
  userLoc: LatLng | null
  onRequestLocation: () => void
  activity: ActivityKey | null
  onActivity: (a: ActivityKey | null) => void
  onVenuePost: (v: VenueDraft) => void
  selectedId?: string
}) {
  const [browseValue] = useUrlValue('browse', 'plans'),
    browse = ['search', 'places'].includes(browseValue) ? browseValue : 'plans'
  const [group, setGroup] = usePlanFilter('group', 'All plans'),
    [query, setQuery] = usePlanFilter('planq'),
    [day, setDay] = usePlanFilter('day', 'all'),
    [area, setArea] = usePlanFilter('planarea')
  const [open, setOpen] = usePlanFilter('open'),
    [women, setWomen] = usePlanFilter('women'),
    [slot, setSlot] = usePlanFilter('time', 'all'),
    [radiusValue, setRadius] = usePlanFilter('radius', '0'),
    [layout, setLayout] = useUrlValue('layout', 'list'),
    [category] = useUrlValue('category', 'football')
  const [filters, setFilters] = useState(false),
    [mapSelected, setMapSelected] = useState<string>(),
    [visited, setVisited] = useState({ search: browse === 'search', places: browse === 'places' })
  const resultsHeading = useRef<HTMLHeadingElement>(null)
  const modeScroll = useRef<Record<string, number>>({})
  const previousMode = useRef(browse)
  useEffect(() => {
    if (previousMode.current !== browse) {
      previousMode.current = browse
      requestAnimationFrame(() => window.scrollTo(0, modeScroll.current[browse] ?? 0))
    }
  }, [browse])
  const radius = [3, 5, 10].includes(Number(radiusValue)) ? Number(radiusValue) : 0
  function setBrowse(
    value: 'plans' | 'places' | 'search',
    changes: Record<string, string | null> = {},
  ) {
    modeScroll.current[browse] = window.scrollY
    if (value !== 'plans') setVisited((v) => ({ ...v, [value]: true }))
    navigate({ browse: value === 'plans' ? null : value, p: null, ...changes })
  }
  const filtered = useMemo(
    () =>
      intents
        .filter(
          (i) =>
            (!activity || i.activity === activity) &&
            (group === 'All plans' || planGroup(i.activity) === group) &&
            matchesPlan(i, query) &&
            matchesPlan(i, area) &&
            matchesDay(i.date, day) &&
            (!open || i.spotsFilled < i.spotsNeeded) &&
            (!women || i.womenOnly) &&
            (slot === 'all' ||
              (slot === 'morning'
                ? +i.startsAt.slice(0, 2) < 12
                : slot === 'afternoon'
                  ? +i.startsAt.slice(0, 2) >= 12 && +i.startsAt.slice(0, 2) < 17
                  : +i.startsAt.slice(0, 2) >= 17)) &&
            (!radius || !userLoc || haversineKm(userLoc, i) <= radius),
        )
        .sort(
          (a, b) =>
            Number(a.spotsFilled >= a.spotsNeeded) - Number(b.spotsFilled >= b.spotsNeeded) ||
            (userLoc
              ? haversineKm(userLoc, a) - haversineKm(userLoc, b)
              : (a.startsAtIso ?? '').localeCompare(b.startsAtIso ?? '')),
        ),
    [intents, activity, group, query, area, day, open, women, slot, radius, userLoc],
  )
  const active =
    (layout === 'map'
      ? filtered.find((i) => i.id === (mapSelected || selectedId))
      : filtered.find((i) => i.id === selectedId)) ?? filtered[0]
  const hasFilters = !!(
    activity ||
    group !== 'All plans' ||
    query ||
    area ||
    day !== 'all' ||
    open ||
    women ||
    slot !== 'all' ||
    radius
  )
  function clear() {
    onActivity(null)
    navigate(
      {
        p: null,
        group: null,
        planq: null,
        planarea: null,
        day: null,
        open: null,
        women: null,
        time: null,
        radius: null,
      },
      'replace',
    )
  }
  function searchVenues() {
    setBrowse('search', {
      q: query.trim() || activity || (group === 'All plans' ? null : group),
      area: area || null,
      pin: null,
      vpages: null,
    })
  }
  const venueActivity = ACTIVITIES.find((a) => a.key === category)?.key ?? 'football'
  const idle = source === 'live' && !intents.length && !hasFilters
  const hasResults = source === 'live' && filtered.length > 0
  const showingMap = layout === 'map' && hasResults
  const advancedCount = [area, open, women, radius, slot !== 'all'].filter(Boolean).length
  function showResults() {
    resultsHeading.current?.focus({ preventScroll: true })
    resultsHeading.current?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
      block: 'start',
    })
  }
  return (
    <section className={browse === 'plans' ? 'plans-home' : 'venue-explorer'}>
      {browse === 'plans' ? (
        <section className="pink-city">
          <img src="/images/jaipur-panorama.webp" alt="" fetchPriority="high" />
          <div className="city-content">
            <h1>Make plans in Jaipur.</h1>
            <p>Meet people nearby for coffee, a game or a day out.</p>
            <form
              className="plan-search"
              role="search"
              aria-label="Find plans"
              onSubmit={(e) => {
                e.preventDefault()
                showResults()
              }}
            >
              <Search size={21} aria-hidden="true" />
              <input
                type="search"
                aria-label="Search plans, activities or areas"
                maxLength={120}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search plans, activities or areas"
                enterKeyHint="search"
              />
              {query && (
                <button
                  type="button"
                  className="clear-query"
                  aria-label="Clear search"
                  onClick={() => setQuery('')}
                >
                  <X size={18} />
                </button>
              )}
              <button className="primary find-plans" type="submit" aria-label="Explore plans">
                <span>Explore plans</span>
                <ArrowRight size={19} aria-hidden="true" />
              </button>
            </form>
          </div>
        </section>
      ) : (
        <div className="venue-heading">
          <button className="text-button" onClick={() => setBrowse('plans')}>
            <ArrowLeft size={17} /> Back to plans
          </button>
          <div>
            <h1>Explore venues</h1>
            {browse === 'places' && (
              <button className="text-button" onClick={() => setBrowse('search', { pin: null })}>
                <Search size={18} /> Search venues
              </button>
            )}
          </div>
        </div>
      )}
      <div hidden={browse !== 'plans'} className="upcoming-plans">
        {!idle && (
          <div className="upcoming-heading">
            <div className="upcoming-title">
              <h2 ref={resultsHeading} tabIndex={-1}>
                Upcoming plans
              </h2>
              {hasResults && (
                <button className="text-button" onClick={searchVenues}>
                  Venues <ArrowUpRight size={16} aria-hidden="true" />
                </button>
              )}
            </div>
            {source === 'live' && intents.length > 0 && (
              <div className="plan-filter-row">
                <div className="simple-plan-filters">
                  <label>
                    <span className="sr-only">Activity</span>
                    <select
                      value={activity || (group !== 'All plans' ? `group:${group}` : '')}
                      onChange={(e) => {
                        const value = e.target.value
                        onActivity(
                          value && !value.startsWith('group:') ? (value as ActivityKey) : null,
                        )
                        setGroup(value.startsWith('group:') ? value.slice(6) : 'All plans')
                      }}
                    >
                      <option value="">Activity</option>
                      <optgroup label="Activity groups">
                        {groups
                          .filter((g) => g !== 'All plans')
                          .map((g) => (
                            <option key={g} value={`group:${g}`}>
                              {g}
                            </option>
                          ))}
                      </optgroup>
                      <optgroup label="Activities">
                        {ACTIVITIES.map((a) => (
                          <option key={a.key} value={a.key}>
                            {a.label}
                          </option>
                        ))}
                      </optgroup>
                    </select>
                    <ChevronDown size={14} aria-hidden="true" />
                  </label>
                  <label>
                    <CalendarDays size={17} aria-hidden="true" className="calendar-symbol" />
                    <span className="sr-only">When</span>
                    <select value={day} onChange={(e) => setDay(e.target.value)}>
                      <option value="all">Date</option>
                      <option value="today">Today</option>
                      <option value="tomorrow">Tomorrow</option>
                      <option value="weekend">Weekend</option>
                    </select>
                    <ChevronDown size={14} aria-hidden="true" />
                  </label>
                  {hasResults && (
                    <button
                      className="secondary"
                      aria-pressed={showingMap}
                      onClick={() => setLayout(layout === 'map' ? 'list' : 'map')}
                    >
                      {layout === 'map' ? (
                        <>
                          <List size={17} /> List
                        </>
                      ) : (
                        <>
                          <Map size={17} /> Map
                        </>
                      )}
                    </button>
                  )}
                </div>
                <button
                  className="more-plan-filters"
                  aria-label="Search & filters"
                  aria-expanded={filters}
                  aria-controls="plan-filters"
                  onClick={() => setFilters(!filters)}
                >
                  <SlidersHorizontal size={17} /> <span>Filters</span>
                  {advancedCount > 0 && <strong>{advancedCount}</strong>}
                </button>
              </div>
            )}
          </div>
        )}
        {filters && source === 'live' && intents.length > 0 && (
          <div id="plan-filters" className="filter-panel production-filters">
            <label>
              Neighbourhood
              <input
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="All Jaipur"
              />
            </label>
            <label>
              Time
              <select value={slot} onChange={(e) => setSlot(e.target.value)}>
                <option value="all">Any time</option>
                <option value="morning">Morning</option>
                <option value="afternoon">Afternoon</option>
                <option value="evening">Evening</option>
              </select>
            </label>
            <label>
              Distance
              <select value={radius} onChange={(e) => setRadius(e.target.value)}>
                <option value="0">Anywhere in Jaipur</option>
                <option value="3">Within 3 km</option>
                <option value="5">Within 5 km</option>
                <option value="10">Within 10 km</option>
              </select>
            </label>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={!!open}
                onChange={(e) => setOpen(e.target.checked ? '1' : '')}
              />
              Only plans with open spots
            </label>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={!!women}
                onChange={(e) => setWomen(e.target.checked ? '1' : '')}
              />
              Women-only plans
            </label>
            <button className="inline-link" onClick={onRequestLocation}>
              <MapPin size={16} />
              Use my location
            </button>
            <button className="inline-link" onClick={clear}>
              Reset filters
            </button>
            <button className="inline-link" onClick={() => setBrowse('places')}>
              Browse activities
            </button>
            {radius > 0 && !userLoc && (
              <p className="text-sm">Use your location to filter by distance.</p>
            )}
          </div>
        )}
        <div className="discovery">
          <div className={`discovery-grid ${showingMap ? 'map-view' : 'plan-card-grid'}`}>
            <section className="plans-list" aria-label="Available plans">
              <div className="list-heading sr-only" aria-live="polite">
                <span>
                  {source === 'loading'
                    ? 'Loading plans…'
                    : `${filtered.length} ${filtered.length === 1 ? 'plan' : 'plans'} to explore`}
                </span>
              </div>
              {source === 'error' ? (
                <div role="alert" className="empty-state">
                  <h2>Plans couldn’t load</h2>
                  <p>Check your connection and try again.</p>
                  <button className="secondary" onClick={onRetry}>
                    Try again
                  </button>
                </div>
              ) : source === 'loading' ? (
                <p className="discovery-loading" role="status">
                  Loading plans in Jaipur…
                </p>
              ) : filtered.length ? (
                filtered.map((i) =>
                  layout === 'map' ? (
                    <PlanRow
                      key={i.id}
                      intent={i}
                      selected={active?.id === i.id}
                      onClick={() => {
                        setMapSelected(i.id)
                        onOpen(i)
                      }}
                    />
                  ) : (
                    <PlanCard key={i.id} intent={i} onOpen={() => onOpen(i)} />
                  ),
                )
              ) : hasFilters ? (
                <div className="plan-feedback">
                  <h3>No plans match yet</h3>
                  <p>
                    {query.trim()
                      ? 'Try a different search or look for matching venues.'
                      : 'Try another date or activity.'}
                  </p>
                  <div>
                    <button className="secondary" onClick={clear}>
                      Clear filters
                    </button>
                    <button className="text-button" onClick={searchVenues}>
                      Find a venue <ArrowRight size={17} />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="first-plan">
                  <CalendarPlus size={26} aria-hidden="true" />
                  <div>
                    <h2 ref={resultsHeading} tabIndex={-1}>
                      No upcoming plans yet
                    </h2>
                    <p>Pick a place and invite people to join.</p>
                  </div>
                  <button className="secondary" onClick={onPost}>
                    <Plus size={18} /> Post a plan
                  </button>
                </div>
              )}
            </section>
            {showingMap ? (
              <Suspense fallback={<p role="status">Loading Jaipur map…</p>}>
                <JaipurMap
                  plans={filtered}
                  selected={active}
                  onSelect={(p) => setMapSelected(p.id)}
                  onDetails={(p) => {
                    onOpen(p)
                  }}
                />
              </Suspense>
            ) : null}
          </div>
        </div>
        <section className="venue-ideas" aria-labelledby="venue-ideas-title">
          <div>
            <h2 id="venue-ideas-title">Places to meet</h2>
            <button className="text-button" onClick={() => setBrowse('search')}>
              Explore venues <ArrowRight size={17} />
            </button>
          </div>
          <ul>
            {venueIdeas.map(({ key, label, photo }) => (
              <li key={key}>
                <button
                  onClick={() =>
                    setBrowse('places', { category: key, pin: null, vpages: null, vlayout: null })
                  }
                >
                  <img src={`/images/jaipur-${photo}.webp`} alt="" />
                  <span>{label}</span>
                  <ArrowUpRight size={22} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <div hidden={browse === 'plans'} className="venue-workspace">
        <Suspense fallback={<p role="status">Loading venues…</p>}>
          <div hidden={browse !== 'search'}>
            {(visited.search || browse === 'search') && (
              <VenueSearch onPost={onVenuePost} intents={intents} onOpenPlan={onOpen} />
            )}
          </div>
          <div hidden={browse !== 'places'}>
            {(visited.places || browse === 'places') && (
              <VenueDiscovery
                activity={venueActivity}
                onActivity={(v) => navigate({ category: v, pin: null, vpages: null }, 'replace')}
                onPost={onVenuePost}
                intents={intents}
                onOpenPlan={onOpen}
              />
            )}
          </div>
        </Suspense>
      </div>
    </section>
  )
}

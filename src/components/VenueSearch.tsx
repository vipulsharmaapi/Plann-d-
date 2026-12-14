import { useEffect, useState } from 'react'
import { navigate, useUrlParams } from '../lib/navigation'
import { VENUE_CATEGORIES } from '../lib/venues'
import { VenueResults } from './VenueDiscovery'
import { VenueSearchForm } from './VenuePresentation'
import type { Intent, VenueDraft } from '../types'
export default function VenueSearch({
  onPost,
  intents = [],
  onOpenPlan,
}: {
  onPost: (draft: VenueDraft) => void
  intents?: Intent[]
  onOpenPlan?: (plan: Intent) => void
}) {
  const params = useUrlParams(),
    urlQuery = params.get('q') ?? '',
    urlArea = params.get('area') ?? ''
  const [query, setQuery] = useState(urlQuery),
    [area, setArea] = useState(urlArea)
  useEffect(() => {
    setQuery(urlQuery)
    setArea(urlArea)
  }, [urlQuery, urlArea])
  const submitted = { query: urlQuery || 'cafés, courts and parks', area: urlArea }
  function search(value = query) {
    const nextQuery = value.trim()
    setQuery(nextQuery)
    navigate({
      browse: 'search',
      q: nextQuery || null,
      area: area || null,
      vsort: null,
      pin: null,
      vpages: null,
    })
  }
  return (
    <div className="venue-search">
      <VenueSearchForm
        query={query}
        area={area}
        onQuery={setQuery}
        onArea={setArea}
        onSearch={search}
      />
      <div className="venue-shortcuts" role="group" aria-label="Quick venue searches">
        {VENUE_CATEGORIES.slice(0, 6).map(({ activity, label, query: suggestion }) => (
          <button
            type="button"
            key={activity}
            aria-pressed={urlQuery === suggestion}
            onClick={() => search(suggestion)}
          >
            {label}
          </button>
        ))}
      </div>
      <VenueResults
        key={JSON.stringify(submitted)}
        search={submitted}
        onPost={onPost}
        intents={intents}
        onOpenPlan={onOpenPlan}
      />
    </div>
  )
}

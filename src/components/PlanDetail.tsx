import { ArrowLeft, Bookmark, Share2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import type { Intent } from '../types'
import PlanPhoto from './PlanPhoto'
import { PlanVenueContext, usePlanVenue } from '../hooks/usePlanVenue'
import type { SavedPlans } from '../hooks/useSavedPlans'
import { publicPlanLink, isAndroidApp } from '../lib/platform'

export default function PlanDetail({
  intent,
  children,
  saved,
  onSave,
  onBack,
}: {
  intent: Intent
  children: ReactNode
  saved: SavedPlans
  onSave: () => void
  onBack?: () => void
}) {
  const venue = usePlanVenue(intent)
  const isSaved = saved.ids.includes(intent.id)
  const [shareNotice, setShareNotice] = useState('')

  async function share() {
    const url = publicPlanLink(intent.id)
    setShareNotice('')
    try {
      if (isAndroidApp()) {
        const { Share } = await import('@capacitor/share')
        await Share.share({ title: intent.title, url })
      } else if (navigator.share) await navigator.share({ title: intent.title, url })
      else {
        await navigator.clipboard.writeText(url)
        setShareNotice('Plan link copied.')
      }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setShareNotice(`Share this link: ${url}`)
    }
  }

  return (
    <PlanVenueContext.Provider value={venue}>
      <article className="plan-detail">
        <div className="detail-top">
          {onBack && (
            <button className="text-button" onClick={onBack}>
              <ArrowLeft size={18} aria-hidden="true" />
              Back to plans
            </button>
          )}
          <div className="detail-tools">
            <button onClick={share} aria-label="Share plan" title="Share plan">
              <Share2 size={18} aria-hidden="true" />
              <span>Share</span>
            </button>
            <button
              aria-label={isSaved ? 'Unsave plan' : 'Save plan'}
              title={isSaved ? 'Unsave plan' : 'Save plan'}
              aria-pressed={isSaved}
              disabled={saved.loading || saved.busy || !!saved.error}
              onClick={onSave}
            >
              <Bookmark size={19} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </div>
        {shareNotice && (
          <p role="status" className="detail-feedback">
            {shareNotice}
          </p>
        )}
        {saved.error && (
          <p role="alert" className="detail-feedback">
            {saved.error}{' '}
            <button className="inline-link" onClick={saved.refresh}>
              Refresh saved plans
            </button>
          </p>
        )}
        <div className="detail-layout">
          <div className="detail-photo">
            <PlanPhoto place={venue.place} name={intent.venueName} loading={venue.loading} />
          </div>
          <div className="detail-content">
            <h1 tabIndex={-1}>{intent.title}</h1>
            {children}
          </div>
        </div>
      </article>
    </PlanVenueContext.Provider>
  )
}

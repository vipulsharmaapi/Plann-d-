import Avatar from './Avatar'
import { humanDay, type Intent } from '../types'
import { CalendarDays, MapPin, ChevronDown, ArrowUpRight } from 'lucide-react'
import { formatTimeRange } from '../lib/time'
import { usePublicProfile } from '../lib/profiles'

const skillLabels = {
  all: 'All levels welcome',
  beginner: 'Beginner friendly',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
}
const bookingLabels = {
  not_needed: 'No booking needed',
  needed: 'Booking still to be arranged',
  confirmed: 'Booked by the host',
}

export default function PlanContext({
  intent,
  onProfile,
}: {
  intent: Intent
  onProfile: (id: string) => void
}) {
  const host = usePublicProfile(intent.userId)
  const hostName = host?.first_name || intent.posterName
  const spots = Math.max(0, intent.spotsNeeded - intent.spotsFilled)
  const showArea =
    intent.venueArea && !intent.venueName.toLowerCase().includes(intent.venueArea.toLowerCase())
  const closed =
    intent.status === 'cancelled'
      ? 'Cancelled'
      : intent.status === 'expired' ||
          (!!intent.endsAtIso && Date.parse(intent.endsAtIso) <= Date.now())
        ? 'Ended'
        : null
  return (
    <div className="detail-context">
      <div className="detail-host">
        <button disabled={!intent.userId} onClick={() => intent.userId && onProfile(intent.userId)}>
          <Avatar userId={intent.userId} name={hostName} size={36} />
          <span>Hosted by {hostName}</span>
        </button>
        <span className="detail-availability">
          {closed || (spots ? `${spots} spot${spots === 1 ? '' : 's'} open` : 'Full')}
        </span>
      </div>
      <div className="detail-facts">
        <div>
          <CalendarDays size={21} aria-hidden="true" />
          <div>
            <strong>{humanDay(intent.date)}</strong>
            <span>{formatTimeRange(intent.startsAt, intent.endsAt)}</span>
          </div>
        </div>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${intent.lat},${intent.lng}${intent.googlePlaceId ? `&query_place_id=${encodeURIComponent(intent.googlePlaceId)}` : ''}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MapPin size={21} aria-hidden="true" />
          <div>
            <strong>
              {intent.venueName} <ArrowUpRight size={16} aria-hidden="true" />
            </strong>
            <span>{showArea ? `${intent.venueArea}, Jaipur` : 'Jaipur'}</span>
            <span className="sr-only">Open in Google Maps</span>
          </div>
        </a>
      </div>
      {intent.womenOnly && <p className="plan-eligibility">Women only</p>}
      {intent.note && <p className="description whitespace-pre-wrap break-words">{intent.note}</p>}
    </div>
  )
}

export function PlanExtras({ intent }: { intent: Intent }) {
  return (
    <details className="plan-disclosure good-to-know">
      <summary>
        Good to know
        <ChevronDown size={16} />
      </summary>
      <div className="more-details">
        <p>
          {intent.spotsFilled + 1} {intent.spotsFilled === 0 ? 'person' : 'people'} confirmed · up
          to {intent.spotsNeeded + 1} including the host
        </p>
        {intent.expectedCost != null || intent.skillLevel || intent.bookingStatus ? (
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            {intent.expectedCost != null && (
              <div>
                <dt className="text-gray-600">Expected cost / person</dt>
                <dd className="font-semibold mt-1">
                  {intent.expectedCost === 0
                    ? 'Free'
                    : `About ₹${Number(intent.expectedCost).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`}
                </dd>
              </div>
            )}
            {intent.skillLevel && (
              <div>
                <dt className="text-gray-600">Skill level</dt>
                <dd className="font-semibold mt-1">{skillLabels[intent.skillLevel]}</dd>
              </div>
            )}
            {intent.bookingStatus && (
              <div className="col-span-2">
                <dt className="text-gray-600">Venue booking</dt>
                <dd className="font-semibold mt-1">{bookingLabels[intent.bookingStatus]}</dd>
              </div>
            )}
          </dl>
        ) : null}
        {intent.meetingInstructions && (
          <div>
            <h3 className="font-semibold text-sm">Where to meet & what to expect</h3>
            <p className="text-sm text-gray-700 mt-1 whitespace-pre-wrap break-words">
              {intent.meetingInstructions}
            </p>
          </div>
        )}
      </div>
    </details>
  )
}

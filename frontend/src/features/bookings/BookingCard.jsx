import { CalendarRegular, DismissCircleRegular, HeartFilled, HeartRegular } from "@fluentui/react-icons";

import { MOCK_NOW } from "../../api/mock/now";
import PaidAmount from "../../components/PaidAmount";
import { formatDateWithYear, formatDay, formatTimeRange } from "../../lib/formatDate";
import { strings } from "../../lib/strings";
import { CardCaret } from "./ActiveBookingCard";

const t=strings.bookings
const card="flex flex-col gap-1.5 rounded-lg border border-border bg-surface p-4 shadow-card"

// Upcoming reservation: status row, name, address, a divider, then the term and the amount.
export function UpcomingCard({booking}){
    return(
        <article className={card}>
            <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-1.5 text-label-sm text-ink-muted">
                    <CalendarRegular fontSize={16} aria-hidden="true"/>
                    {t.upcoming}
                </span>
                <CardCaret/>
            </div>
            <h2 className="text-heading">{booking.spot_name}</h2>
            <p className="text-body-sm text-ink-muted">{booking.address}</p>
            <div className="mt-2 mb-0.5 h-px bg-border"/>
            <div className="flex items-baseline justify-between gap-3">
                <span className="text-body-sm">{formatDay(booking.starts_at,MOCK_NOW)+" "+formatTimeRange(booking.starts_at,booking.ends_at)}</span>
                <PaidAmount value={booking.amount}/>
            </div>
        </article>
    )
}

// A past visit (completed or cancelled). The heart marks a favourite spot. A cancelled one has no amount:
// the whole price is always returned, so the card says so in words.
export function HistoryCard({booking}){
    const cancelled=booking.status==="cancelled"
    const favorite=booking.is_favorite
    const Heart=favorite?HeartFilled:HeartRegular
    return(
        <article className={card}>
            <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    {cancelled&&(
                        <span className="mb-0.5 flex items-center gap-1.5 text-label-sm text-ink-muted">
                            <DismissCircleRegular fontSize={16} aria-hidden="true"/>
                            {t.cancelled}
                        </span>
                    )}
                    <h2 className="text-heading">{booking.spot_name}</h2>
                    <p className="text-body-sm text-ink-muted">{booking.address}</p>
                </div>
                <div className="-my-2 -mr-2.5 flex shrink-0 items-center">
                    <button
                        type="button"
                        aria-label={t.favorite}
                        aria-pressed={favorite}
                        className="flex size-touch items-center justify-center rounded-full active:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                    >
                        <Heart fontSize={24} aria-hidden="true" className={favorite?"text-accent":"text-ink"}/>
                    </button>
                    <CardCaret flush/>
                </div>
            </div>
            <div className="mt-1.5 mb-0.5 h-px bg-border"/>
            <div className="flex items-baseline justify-between gap-3">
                <span className="text-body-sm text-ink-muted">{formatDateWithYear(booking.starts_at)+", "+formatTimeRange(booking.starts_at,booking.ends_at)}</span>
                {cancelled?<span className="text-body-sm text-ink-muted">{t.refunded}</span>:<PaidAmount value={booking.amount}/>}
            </div>
        </article>
    )
}

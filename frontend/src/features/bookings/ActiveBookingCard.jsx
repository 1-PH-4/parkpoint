import { ChevronRightRegular, ClockRegular } from "@fluentui/react-icons";

import { MOCK_NOW } from "../../api/mock/now";
import Button from "../../components/Button";
import PaidAmount from "../../components/PaidAmount";
import { formatDay, formatRemaining, formatTimeRange } from "../../lib/formatDate";
import { strings } from "../../lib/strings";

const t=strings.bookings

// The reservation happening now (design.md, Active surface). It is an ordinary card: "live" is the content, not a colour.
// The remaining time and the progress bar are computed from the same moment, so they always agree.
export default function ActiveBookingCard({booking}){
    const start=new Date(booking.starts_at)
    const end=new Date(booking.ends_at)
    const elapsed=(new Date(MOCK_NOW)-start)/(end-start)

    return(
        <article className="flex flex-col gap-2.5 rounded-lg border border-border bg-surface p-4 shadow-card">
            <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-1.5 text-label-sm font-bold">
                    <ClockRegular fontSize={16} aria-hidden="true"/>
                    {t.live}
                </span>
                <CardCaret/>
            </div>
            <div>
                <h2 className="text-heading">{booking.spot_name}</h2>
                <p className="text-body-sm text-ink-muted">{booking.address}</p>
            </div>
            <div className="flex flex-col gap-1.5">
                <div>
                    <p className="text-label-sm text-ink-muted">{t.remaining}</p>
                    <p className="tnum text-num-lg">{formatRemaining(booking.ends_at,MOCK_NOW)}</p>
                </div>
                <div className="flex h-1.5 overflow-hidden rounded-full bg-surface-sunken">
                    {/* The one inline style: the width is data, Tailwind cannot know it. */}
                    <div style={{width:Math.round(elapsed*100)+"%"}} className="rounded-full bg-accent"/>
                </div>
            </div>
            <div className="flex items-baseline justify-between gap-3">
                <span className="text-body-sm">{formatDay(booking.starts_at,MOCK_NOW)+" "+formatTimeRange(booking.starts_at,booking.ends_at)}</span>
                <PaidAmount value={booking.amount} strong/>
            </div>
            <div className="flex items-center justify-between gap-3">
                <div className="flex flex-col gap-1">
                    <span className="text-label-sm text-ink-muted">{t.entryCode}</span>
                    <span className="tnum text-num-lg">{booking.entry_code}</span>
                </div>
                <Button>{t.navigate}</Button>
            </div>
        </article>
    )
}

// The caret that opens the reservation detail (not built yet). 44px target, pulled into the card's corner
// unless `flush` (the parent already does that).
export function CardCaret({flush=false}){
    return(
        <button
            type="button"
            aria-label={t.showDetail}
            className={(flush?"":"-my-2 -mr-2.5 ")+"flex size-touch shrink-0 items-center justify-center rounded-full active:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"}
        >
            <ChevronRightRegular fontSize={20} aria-hidden="true" className="text-ink-muted"/>
        </button>
    )
}

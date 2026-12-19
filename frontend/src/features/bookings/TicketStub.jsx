import { Link } from "react-router-dom";

import { dayLabel, dayNumber, timeRange, weekdayShort } from "./bookingTimes";

// One upcoming reservation as a ticket stub (mockup 3a/3b): 84px high, photo, name, "Zajtra · 08:00 – 12:00" and the day at the right.
// Built like the vehicle card of the booking form (one rounded card, 1px border, shadow-map) so the stack looks the same when the cards overlap.
// `style` is the place in the stack (top and scale); `interactive` makes it a link (the stack is expanded, or there is only one stub).
export default function TicketStub({booking,interactive,style}){
    const content=(
        <>
            <img src={booking.photos[0]} alt="" className="h-full w-24 shrink-0 object-cover"/>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate text-subhead font-bold">{booking.spot_name}</span>
                <span className="tnum truncate text-body-sm text-ink-muted"><span className="font-bold text-ink">{dayLabel(booking.starts_at)}</span>{" · "+timeRange(booking.starts_at,booking.ends_at)}</span>
            </span>
            <span className="relative flex w-16 shrink-0 flex-col items-center justify-center">
                <span aria-hidden="true" className="absolute inset-y-3 left-0 border-l-2 border-dashed border-border"/>
                <span className="text-caption font-bold text-ink-soft">{weekdayShort(booking.starts_at)}</span>
                <span className="tnum text-title font-extrabold tracking-day">{dayNumber(booking.starts_at)}</span>
            </span>
        </>
    )
    const classes="absolute inset-x-0 flex h-21 origin-bottom items-center gap-3 overflow-hidden rounded-lg border border-border bg-surface text-ink shadow-map transition-all duration-350 ease-stack motion-reduce:transition-none"
    if(interactive) return <Link to={"/bookings/"+booking.id} style={style} className={classes+" focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"}>{content}</Link>
    return <div style={style} className={classes}>{content}</div>
}

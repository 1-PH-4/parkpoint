import { Link } from "react-router-dom";

import { dayLabel, dayNumber, timeRange, weekdayShort } from "./bookingTimes";

// One upcoming reservation as a ticket stub (mockup 3a/3b): 84px high, photo, name, "Zajtra · 08:00 – 12:00" and the day at the right.
// The same card as on Prehľad (84px, 1px border, shadow-card); its place in the stack is set by UpcomingStack.
export default function TicketStub({booking}){
    return(
        <Link
            to={"/bookings/"+booking.id}
            className="press flex h-21 items-center gap-3 overflow-hidden rounded-lg border border-border bg-surface text-ink shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
            <img src={booking.photos[0]} alt="" className="h-full w-24 shrink-0 object-cover"/>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate text-subhead font-bold">{booking.spot_name}</span>
                <span className="tnum truncate text-body-sm text-ink-muted"><span className="font-bold text-ink">{dayLabel(booking.starts_at)}</span>{" · "+timeRange(booking.starts_at,booking.ends_at)}</span>
            </span>
            <span className="relative flex w-16 shrink-0 flex-col items-center justify-center self-stretch">
                <span aria-hidden="true" className="absolute inset-y-3 left-0 border-l-2 border-dashed border-border"/>
                <span className="text-caption font-bold text-ink-soft">{weekdayShort(booking.starts_at)}</span>
                <span className="tnum text-title font-extrabold tracking-day">{dayNumber(booking.starts_at)}</span>
            </span>
        </Link>
    )
}

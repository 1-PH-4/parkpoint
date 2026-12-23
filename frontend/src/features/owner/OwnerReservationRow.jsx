import { Link } from "react-router-dom";

import { formatTime } from "../../lib/formatDate";
import { strings } from "../../lib/strings";

const t=strings.owner

// One reservation on Prehľad (mockup 4a): 84px card with the spot photo, the name (a green dot when the spot is occupied now),
// the plate, a dashed line and "do 12:00" (occupied, the end) or "od 17:00" (upcoming, the start). It opens the owner's detail (4b, 4c).
export default function OwnerReservationRow({reservation,occupied=false}){
    return(
        <Link
            to={"/owner/reservations/"+reservation.id}
            aria-label={reservation.spot_name+", "+t.showDetail}
            className="press flex h-21 items-center gap-3 overflow-hidden rounded-lg border border-border bg-surface pr-4 text-ink shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
            <img src={reservation.photos[0]} alt="" className="h-full w-26 shrink-0 object-cover"/>
            <span className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
                <span className="flex max-w-full items-center gap-1.5 text-subhead font-bold">
                    <span className="truncate">{reservation.spot_name}</span>
                    {occupied&&<span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-success-on-dark"/>}
                </span>
                <span className="text-label-sm font-bold tracking-plate whitespace-nowrap">{reservation.vehicle.plate}</span>
            </span>
            <span aria-hidden="true" className="my-3 self-stretch border-l-2 border-dashed border-border"/>
            <span className="tnum flex shrink-0 flex-col items-end gap-0.5">
                <span className="text-caption text-ink-soft">{occupied?t.until:t.from}</span>
                <span className="text-subhead font-extrabold whitespace-nowrap">{formatTime(occupied?reservation.ends_at:reservation.starts_at)}</span>
            </span>
        </Link>
    )
}

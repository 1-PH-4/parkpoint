import { BookmarkFilled, LocationRegular } from "@fluentui/react-icons";
import { Link } from "react-router-dom";

import { formatAmount } from "../../lib/formatPrice";
import { strings } from "../../lib/strings";

const t=strings.bookings

// A saved spot as a large photo card (mockup 3d). The card opens the spot detail; the bookmark removes it from the saved list.
// The link covers the whole card and the button sits on top of it, because a button must not be inside a link.
export default function SavedCard({spot,onRemove}){
    return(
        <article className="relative h-52 flex-none overflow-hidden rounded-photo bg-surface-sunken shadow-card">
            <img src={spot.photos[0]} alt="" className="size-full object-cover"/>
            <div aria-hidden="true" className="absolute inset-0 bg-photo-fade-card"/>
            <Link to={"/spots/"+spot.id} className="absolute inset-0 flex items-end justify-between gap-3 px-4 pb-3.5 text-on-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
                <span className="flex min-w-0 flex-col">
                    <span className="truncate text-num-photo tracking-name">{spot.name}</span>
                    <span className="flex items-center gap-1 text-label-sm leading-4.5 opacity-90">
                        <LocationRegular fontSize={14} aria-hidden="true"/>
                        {spot.district+", "+strings.map.city}
                    </span>
                </span>
                <span className="tnum flex h-8 shrink-0 items-center rounded-full bg-chip-on-photo px-3 text-body-sm font-extrabold">
                    {formatAmount(spot.price)+" €"}
                    <span className="font-semibold">{" "+t.perHour}</span>
                </span>
            </Link>
            <button
                type="button"
                aria-label={t.removeSaved}
                onClick={onRemove}
                className="absolute top-3 right-3 flex size-10 items-center justify-center rounded-full bg-surface text-accent shadow-photo-button before:absolute before:-inset-0.5 before:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
                <BookmarkFilled fontSize={20} aria-hidden="true"/>
            </button>
        </article>
    )
}

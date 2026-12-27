import { Link } from "react-router-dom";

import BookmarkButton from "../../components/BookmarkButton";
import PinLabel from "../../components/PinLabel";
import { formatAmount } from "../../lib/formatPrice";
import { strings } from "../../lib/strings";
import { formatArea } from "../spots/spotFormat";

const t=strings.bookings

// A saved spot as a large photo card (mockup 3d). The card opens the spot detail; the bookmark removes it from the saved list.
// The link covers the whole card and the button sits on top of it, because a button must not be inside a link.
export default function SavedCard({spot,onRemove}){
    return(
        <article className="press-card relative h-52 flex-none overflow-hidden rounded-photo bg-surface-sunken shadow-card">
            <img src={spot.photos[0]} alt="" className="size-full object-cover"/>
            <div aria-hidden="true" className="absolute inset-0 bg-photo-fade-card"/>
            <Link data-card-tap to={"/spots/"+spot.id+"/detail"} className="absolute inset-0 flex items-end justify-between gap-3 px-4 pb-3.5 text-on-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
                <span className="flex min-w-0 flex-col">
                    <span className="truncate text-num-photo tracking-name">{spot.name}</span>
                    <PinLabel>{formatArea(spot.district,spot.city)}</PinLabel>
                </span>
                <span className="tnum flex h-8 shrink-0 items-center rounded-full bg-chip-on-photo px-3 text-body-sm font-extrabold">
                    {formatAmount(spot.price)+" €"}
                    <span className="font-semibold">{" "+t.perHour}</span>
                </span>
            </Link>
            <BookmarkButton saved label={t.removeSaved} onClick={onRemove}/>
        </article>
    )
}

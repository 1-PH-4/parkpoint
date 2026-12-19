import { ImageRegular, LocationRegular, MoreVerticalRegular } from "@fluentui/react-icons";
import { useNavigate } from "react-router-dom";

import { formatAmount } from "../../lib/formatPrice";
import { strings } from "../../lib/strings";
import ListingMenu from "./ListingMenu";
import SpotStatusBadge from "./SpotStatusBadge";

const t=strings.owner

// Listing card, photo first (2.0 mockup 5a): the photo fills the card, the status pill sits top left, the row menu button top right,
// name, area and price at the bottom over a dark fade. A tap on the card opens "Upraviť miesto".
// The menu is drawn outside the card (the card clips its content) and is anchored under the menu button, right edges aligned.
export default function ListingCard({spot,menuOpen,onMenu,onCloseMenu,onDelete}){
    const navigate=useNavigate()
    const url=spot.photos[0]
    const edit=()=>navigate("/owner/spots/"+spot.id+"/edit")
    return(
        <div className="relative">
            <article className="relative h-52 overflow-hidden rounded-photo bg-surface-sunken text-on-ink shadow-card">
                {url?<img src={url} alt="" className="size-full object-cover"/>:<ImageRegular fontSize={32} aria-hidden="true" className="absolute inset-0 m-auto text-border-strong"/>}
                <div aria-hidden="true" className="absolute inset-0 bg-photo-fade-card"/>
                {/* The whole card is one link-like button; the menu button below sits on top of it. */}
                <button type="button" onClick={edit} aria-label={spot.name} className="absolute inset-0 rounded-photo focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"/>
                <SpotStatusBadge status={spot.status} className="pointer-events-none absolute top-3 left-3"/>
                <div className="pointer-events-none absolute inset-x-4 bottom-3.5 flex items-end justify-between gap-3">
                    <div className="flex min-w-0 flex-col">
                        <h2 className="truncate text-num-photo">{spot.name}</h2>
                        <p className="flex items-center gap-1 text-label-sm text-on-ink">
                            <LocationRegular fontSize={14} aria-hidden="true"/>
                            {spot.district+", "+spot.city}
                        </p>
                    </div>
                    <p className="flex h-8 shrink-0 items-center rounded-full bg-chip-on-photo px-3 text-body-sm">
                        <span className="tnum font-extrabold">{formatAmount(spot.price)}</span>
                        <span className="font-semibold">&nbsp;{strings.common.perHour}</span>
                    </p>
                </div>
                <button
                    type="button"
                    onClick={onMenu}
                    aria-label={t.spotOptions+" "+spot.name}
                    aria-haspopup="menu"
                    aria-expanded={menuOpen}
                    className="absolute top-3 right-3 flex size-10 items-center justify-center rounded-full bg-chip-on-photo focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                    <MoreVerticalRegular fontSize={20} aria-hidden="true"/>
                </button>
            </article>
            {menuOpen&&<ListingMenu onEdit={edit} onDelete={onDelete} onClose={onCloseMenu}/>}
        </div>
    )
}

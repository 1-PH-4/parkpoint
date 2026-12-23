import { ChevronRightRegular, LockClosedRegular } from "@fluentui/react-icons";
import { Link, useParams } from "react-router-dom";

import DetailHeader from "../components/DetailHeader";
import { ErrorState } from "../features/bookings/BookingStates";
import SpotStatusBadge from "../features/owner/SpotStatusBadge";
import PhotoSwiper from "../features/spots/PhotoSwiper";
import { formatArea, formatHeight } from "../features/spots/spotFormat";
import useBack from "../hooks/useBack";
import useOwnerSpot from "../hooks/useOwnerSpot";
import { formatAmount } from "../lib/formatPrice";
import { strings } from "../lib/strings";

const t=strings.owner.edit
const plural=new Intl.PluralRules("sk")

// A row that opens an edit screen: label at the left, the current value and a caret at the right.
function Tile({to,label,value}){
    return(
        <Link to={to} className="active:bg-surface-muted flex min-h-15 items-center gap-3 border-b border-border last:border-b-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
            <span className="flex-1 text-body-strong">{label}</span>
            <span className="text-body-sm text-ink-soft">{value}</span>
            <ChevronRightRegular fontSize={20} aria-hidden="true" className="text-ink-muted"/>
        </Link>
    )
}

// A fact that can not change after publishing: not a link, no caret, a lock instead (the locked-field idea of 11h).
function LockedRow({label,value}){
    return(
        <div className="flex min-h-13 items-center gap-2.5 border-b border-border last:border-b-0">
            <span className="flex-1 text-body-sm text-ink-soft">{label}</span>
            <span className="text-body-sm font-semibold text-ink-muted">{value}</span>
            <LockClosedRegular fontSize={16} aria-label={t.locked} className="text-ink-placeholder"/>
        </div>
    )
}

// Upraviť miesto (5c): a photo header, four tiles that open the edit screens, then the facts that are locked after publishing.
// The spot comes from the store by the route id, so every saved change shows here when you come back.
export default function OwnerSpotEditPage(){
    const {id}=useParams()
    const goBack=useBack("/owner/spots")
    const spot=useOwnerSpot(id)

    let body
    if(!spot) body=<ErrorState message={t.notFound}/>
    else{
        const base="/owner/spots/"+spot.id
        const count=spot.photos.length
        body=(
            <div className="flex flex-col gap-2.5 pb-4">
                {/* The photos swipe (PhotoSwiper, with its dots); the fade, the status and the name are drawn over them and take no touches. */}
                <div className="relative flex-none overflow-hidden bg-surface-sunken text-on-ink">
                    <PhotoSwiper spot={spot} height="h-50"/>
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-photo-fade-card"/>
                    <SpotStatusBadge status={spot.status} className="pointer-events-none absolute top-3 left-3"/>
                    <div className="pointer-events-none absolute inset-x-5 bottom-3.5 flex flex-col">
                        <h2 className="text-title-section">{spot.name}</h2>
                        <p className="text-body-sm text-on-photo-muted">{formatArea(spot.address,spot.city)}</p>
                    </div>
                </div>
                <p className="px-5 pt-2 text-label-sm text-ink-soft">{t.hint}</p>
                <div className="border-y border-border bg-surface px-5">
                    <Tile to={base+"/photos"} label={t.photos} value={count+" "+t.photosCount[plural.select(count)]}/>
                    <Tile to={base+"/code"} label={t.codeAndDescription} value={spot.entry_code||t.noCode}/>
                    <Tile to={base+"/price"} label={t.price} value={formatAmount(spot.price)+" "+strings.common.perHour}/>
                    <Tile to={base+"/availability"} label={t.availability} value={t.availabilitySet}/>
                </div>
                <p className="px-5 pt-2.5 text-label-sm text-ink-soft">{t.lockedNote}</p>
                <div className="border-y border-border bg-surface px-5">
                    <LockedRow label={t.location} value={formatArea(spot.address,spot.city)}/>
                    <LockedRow label={t.type} value={strings.spotDetail.types[spot.spot_type]}/>
                    <LockedRow label={t.entry} value={strings.spotDetail.entryMethods[spot.entry_method]}/>
                    <LockedRow label={t.maxHeight} value={formatHeight(spot.max_vehicle_height_cm)}/>
                    <LockedRow label={t.cars} value={String(spot.capacity)}/>
                </div>
            </div>
        )
    }

    return(
        <div className="flex h-full flex-col bg-surface-muted motion-safe:animate-fade-up">
            <DetailHeader title={t.title} onBack={goBack}/>
            <div className="min-h-0 flex-1 overflow-y-auto">{body}</div>
        </div>
    )
}

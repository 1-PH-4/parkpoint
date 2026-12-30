import { ChevronRightRegular, LockClosedRegular } from "@fluentui/react-icons";
import { Link, useParams } from "react-router-dom";

import DetailHeader from "../components/DetailHeader";
import { ErrorState } from "../features/bookings/BookingStates";
import SpotStatusBadge from "../features/owner/SpotStatusBadge";
import PhotoScreen from "../features/spots/PhotoScreen";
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
        <Link to={to} className="active:bg-surface-active flex min-h-15 items-center gap-3 border-b border-border last:border-b-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
            <span className="flex-1 text-body-strong">{label}</span>
            <span className="text-body-sm text-ink-secondary">{value}</span>
            <ChevronRightRegular fontSize={20} aria-hidden="true" className="text-ink-muted"/>
        </Link>
    )
}

// A fact that can not change after publishing: not a link, no caret, a lock instead (the locked-field idea of 11h).
function LockedRow({label,value}){
    return(
        <div className="flex min-h-13 items-center gap-2.5 border-b border-border last:border-b-0">
            <span className="flex-1 text-body-sm text-ink-secondary">{label}</span>
            <span className="text-body-sm font-semibold text-ink-muted">{value}</span>
            <LockClosedRegular fontSize={16} aria-label={t.locked} className="text-ink-placeholder"/>
        </div>
    )
}

// A full-width white block without rounded corners; its text is 20px from the screen edge.
const block="bg-surface px-5 shadow-block"

// Upraviť miesto (5c): the photo screen with the listing status on the photo, four tiles that open the edit screens, then the facts that are locked after publishing.
// The spot comes from the store by the route id, so every saved change shows here when you come back.
export default function OwnerSpotEditPage(){
    const {id}=useParams()
    const goBack=useBack("/owner/spots")
    const spot=useOwnerSpot(id)

    const frame="flex h-full flex-col bg-surface-muted motion-safe:animate-fade-up"
    if(!spot){
        return(
            <div className={frame}>
                <DetailHeader title={t.title} onBack={goBack}/>
                <ErrorState message={t.notFound}/>
            </div>
        )
    }

    const base="/owner/spots/"+spot.id
    const count=spot.photos.length
    return(
        <div className={frame}>
            <PhotoScreen
                title={t.title}
                onBack={goBack}
                name={spot.name}
                line={formatArea(spot.address,spot.city)}
                photos={spot.photos}
                overlay={<SpotStatusBadge status={spot.status} className="absolute top-3 left-4"/>}
            >
                <p className="px-5 pt-5 pb-2.5 text-body-sm text-ink-secondary">{t.hint}</p>
                <div className={block}>
                    <Tile to={base+"/photos"} label={t.photos} value={count+" "+t.photosCount[plural.select(count)]}/>
                    <Tile to={base+"/code"} label={t.codeAndDescription} value={spot.entry_code||t.noCode}/>
                    <Tile to={base+"/price"} label={t.price} value={formatAmount(spot.price)+" "+strings.common.perHour}/>
                    <Tile to={base+"/availability"} label={t.availability} value={t.availabilitySet}/>
                </div>
                <p className="px-5 pt-6 pb-2.5 text-body-sm text-ink-secondary">{t.lockedNote}</p>
                <div className={block}>
                    <LockedRow label={t.location} value={formatArea(spot.address,spot.city)}/>
                    <LockedRow label={t.type} value={strings.spotDetail.types[spot.spot_type]}/>
                    <LockedRow label={t.entry} value={strings.spotDetail.entryMethods[spot.entry_method]}/>
                    <LockedRow label={t.maxHeight} value={formatHeight(spot.max_vehicle_height_cm)}/>
                    <LockedRow label={t.cars} value={String(spot.capacity)}/>
                </div>
            </PhotoScreen>
        </div>
    )
}

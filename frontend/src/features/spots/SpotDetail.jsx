import {
    BookmarkFilled, BookmarkRegular, BuildingMultipleRegular, DialpadRegular, HomeRegular, LocationRegular,
    LockClosedRegular, PersonRegular, RulerRegular,
} from "@fluentui/react-icons";
import { CarProfile } from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";

import Button from "../../components/Button";
import { formatDistance } from "../../lib/distance";
import useSavedSpots from "../../hooks/useSavedSpots";
import { formatAmount } from "../../lib/formatPrice";
import { strings } from "../../lib/strings";
import AvailabilityDays from "./AvailabilityDays";
import PhotoSwiper from "./PhotoSwiper";
import { formatCapacity, formatHeight } from "./spotFormat";

const t=strings.spotDetail

// The capacity icon is Phosphor CarProfile, as in the mockup (design.md, Iconography), drawn at the size of the Fluent ones.
const CarIcon=({fontSize,...props})=><CarProfile size={fontSize} {...props}/>

function FactRow({icon:Icon,label,value}){
    return(
        <div className="flex min-h-13 items-center gap-3 border-b border-border last:border-b-0">
            <Icon fontSize={20} aria-hidden="true" className="shrink-0 text-ink-muted"/>
            <span className="flex-1 text-body">{label}</span>
            <span className="text-body-strong">{value}</span>
        </div>
    )
}

// Detail of a spot before payment (mockup 2a): it has a district and no street address or exact position,
// and the server does not send them yet either. `distance` is in metres, or null while the user position is unknown.
export default function SpotDetail({spot,distance}){
    const navigate=useNavigate()
    // The bookmark is the shared saved list: the same spots appear in Rezervácie, Uložené.
    const {isSaved,toggle}=useSavedSpots()
    const saved=isSaved(spot.id)
    const ProviderIcon=spot.provider_type==="business"?BuildingMultipleRegular:PersonRegular

    return(
        <div className="flex h-full flex-col">
            <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pb-4">
                <article className="flex-none border-b border-border bg-surface">
                    <div className="relative text-on-ink">
                        <PhotoSwiper spot={spot}/>
                        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-photo-fade"/>
                        <button
                            type="button"
                            aria-label={saved?t.saved:t.save}
                            aria-pressed={saved}
                            onClick={()=>toggle(spot.id)}
                            className={"absolute top-3 right-3 flex size-10 items-center justify-center rounded-full "+"bg-surface "+(saved?"text-accent":"text-ink")+" before:absolute before:-inset-0.5 before:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"}
                        >
                            {saved?<BookmarkFilled fontSize={20} aria-hidden="true"/>:<BookmarkRegular fontSize={20} aria-hidden="true"/>}
                        </button>
                        <div className="pointer-events-none absolute inset-x-5 bottom-4 flex flex-col gap-0.5">
                            <h2 className="text-title-lg font-extrabold">{spot.name}</h2>
                            <p className="text-body-sm text-on-photo-muted">{spot.district+", "+strings.map.city}</p>
                        </div>
                    </div>
                    <div className="flex items-center justify-between px-5 py-4">
                        <span className="flex items-baseline gap-1.5">
                            <span className="text-display">{formatAmount(spot.price)}</span>
                            <span className="text-body-sm text-ink-soft">{strings.common.perHour}</span>
                        </span>
                        {distance!==null&&(
                            <span className="flex h-9 items-center gap-1.5 rounded-full bg-surface-muted pr-3.5 pl-2.5 text-num-sm whitespace-nowrap">
                                <LocationRegular fontSize={16} aria-hidden="true" className="shrink-0"/>
                                {formatDistance(distance)}
                            </span>
                        )}
                    </div>
                </article>

                <section className="border-y border-border bg-surface px-5">
                    <FactRow icon={HomeRegular} label={t.type} value={t.types[spot.spot_type]}/>
                    <FactRow icon={DialpadRegular} label={t.entry} value={t.entryMethods[spot.entry_method]}/>
                    <FactRow icon={RulerRegular} label={t.height} value={formatHeight(spot.max_vehicle_height_cm)}/>
                    <FactRow icon={CarIcon} label={t.capacity} value={formatCapacity(spot.capacity)}/>
                </section>

                <section className="flex flex-col gap-3.5 border-y border-border bg-surface px-5 py-4">
                    <AvailabilityDays spot={spot}/>
                    <div className="flex items-center gap-3 border-t border-border pt-3.5">
                        <span className="flex size-10 items-center justify-center rounded-full bg-surface-muted">
                            <ProviderIcon fontSize={20} aria-hidden="true"/>
                        </span>
                        <span className="flex-1 text-subhead">{t.provider[spot.provider_type]}</span>
                        <span className="flex items-center gap-1.5 text-label-sm text-ink-muted">
                            <LockClosedRegular fontSize={16} aria-hidden="true"/>
                            {t.exactLocation}
                        </span>
                    </div>
                </section>
            </div>
            {/* Sticky bar: the amount at the left, the one orange button takes the rest. */}
            <div className="flex flex-none items-center gap-4 border-t border-border bg-surface p-4">
                <span className="flex shrink-0 items-baseline gap-1">
                    <span className="text-num-lg">{formatAmount(spot.price)}</span>
                    <span className="text-body-sm text-ink-muted">{strings.common.perHour}</span>
                </span>
                <div className="flex flex-1 flex-col"><Button onClick={()=>navigate("/spots/"+spot.id+"/book")}>{strings.map.reserve}</Button></div>
            </div>
        </div>
    )
}

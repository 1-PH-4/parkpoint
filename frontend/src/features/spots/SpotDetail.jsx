import { PersonRegular } from "@fluentui/react-icons";

import Button from "../../components/Button";
import { formatDistance } from "../../lib/distance";
import { formatAmount } from "../../lib/formatPrice";
import { strings } from "../../lib/strings";
import PhotoSwiper from "./PhotoSwiper";
import { formatCapacity, formatHeight } from "./spotFormat";

const t=strings.spotDetail

function FactRow({label,value}){
    return(
        <div className="flex min-h-14 items-center gap-3 border-b border-border px-4">
            <span className="min-w-0 flex-1 text-body">{label}</span>
            <span className="shrink-0 text-body-sm text-ink-muted">{value}</span>
        </div>
    )
}

// Body of the spot detail, shown before payment: it has a district and an approximate position only,
// never a street address or the exact location (the server does not send them yet either).
// `distance` is in metres, or null while the user position is unknown.
export default function SpotDetail({spot,distance}){
    return(
        <div className="flex h-full flex-col">
            <div className="min-h-0 flex-1 overflow-y-auto">
                <div className="mx-gutter mt-2">
                    <PhotoSwiper spot={spot}/>
                </div>
                <div className="flex flex-col gap-6 p-4">
                    <div className="flex flex-col gap-2">
                        <div className="flex flex-col gap-0.5">
                            <h2 className="text-heading">{spot.name}</h2>
                            <p className="text-body-sm text-ink-muted">{spot.district}</p>
                        </div>
                        <p className="text-body-sm text-ink-muted">{t.exactLocation}</p>
                        <div className="flex items-baseline justify-between gap-3">
                            <span className="flex items-baseline gap-1.5">
                                <span className="text-num-md">{formatAmount(spot.price)}</span>
                                <span className="text-body-sm text-ink-muted">{strings.common.perHour}</span>
                            </span>
                            {distance!==null&&<span className="text-body-sm text-ink-muted">{formatDistance(distance)+" "+t.fromYou}</span>}
                        </div>
                        <div className="flex items-center gap-1.5 text-label-sm text-ink-muted">
                            <PersonRegular fontSize={16} aria-hidden="true"/>
                            {t.provider[spot.provider_type]}
                        </div>
                    </div>
                    <div className="rounded-lg border border-border bg-surface shadow-card">
                        <FactRow label={t.type} value={t.types[spot.spot_type]}/>
                        <FactRow label={t.entry} value={t.entryMethods[spot.entry_method]}/>
                        <FactRow label={t.height} value={formatHeight(spot.max_vehicle_height_cm)}/>
                        <FactRow label={t.capacity} value={formatCapacity(spot.capacity)}/>
                        <div className="flex flex-col gap-1 p-4">
                            <span className="text-body">{t.availability}</span>
                            <span className="text-body-sm text-ink-muted">{t.availableNow}</span>
                            <span className="mt-1 text-caption text-ink-muted">{t.availabilityHint}</span>
                        </div>
                    </div>
                </div>
            </div>
            {/* Sticky bar: the amount at the left, the one orange button takes the rest. Look-only until Rezervovať exists. */}
            <div className="flex flex-none items-center gap-3 border-t border-border bg-surface p-4">
                <span className="flex shrink-0 items-baseline gap-1.5">
                    <span className="text-num-lg">{formatAmount(spot.price)}</span>
                    <span className="text-body-sm text-ink-muted">{strings.common.perHour}</span>
                </span>
                <div className="flex flex-1 flex-col"><Button>{strings.map.reserve}</Button></div>
            </div>
        </div>
    )
}

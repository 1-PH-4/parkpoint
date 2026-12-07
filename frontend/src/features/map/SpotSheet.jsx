import { MapPin } from "@phosphor-icons/react";

import BottomSheet from "../../components/BottomSheet";
import Button from "../../components/Button";
import { formatDistance } from "../../lib/distance";
import { formatPrice } from "../../lib/formatPrice";
import { strings } from "../../lib/strings";
import { SpotPhoto } from "./RecommendedSpots";

// `distance` is in metres, or null while the user position is unknown.
export default function SpotSheet({spot,distance,onClose}){
    return(
        // The spot name is content, not a sheet title, so it only labels the dialog.
        <BottomSheet handle ariaLabel={spot.name} onClose={onClose}>
            <div className="flex flex-col gap-3">
                <SpotPhoto spot={spot} className="aspect-video w-full rounded-md" iconSize={32}/>
                <h2 className="truncate text-heading">{spot.name}</h2>
                <div className="-mt-2 flex flex-col gap-1 text-body-sm text-ink-muted">
                    <div className="flex items-center gap-2">
                        <MapPin size={16} weight="bold" aria-hidden="true" className="shrink-0"/>
                        <span className="truncate">{spot.district}</span>
                    </div>
                    <p>{strings.map.approximateArea}</p>
                </div>
                <div className="flex items-baseline justify-between">
                    <span>
                        <span className="text-num-md text-ink">{formatPrice(spot.price)}</span>
                        <span className="text-body-sm text-ink-muted"> {strings.common.perHour}</span>
                    </span>
                    {distance!==null&&<span className="text-body-sm text-ink-muted">{formatDistance(distance)}</span>}
                </div>
                {/* Look-only until the booking screen (Rezervovať) and the spot detail screen exist. */}
                <div className="flex flex-col">
                    <Button>{strings.map.reserve}</Button>
                    <Button variant="text">{strings.map.showDetail}</Button>
                </div>
            </div>
        </BottomSheet>
    )
}

import { LocationRegular } from "@fluentui/react-icons";
import { useNavigate } from "react-router-dom";

import BottomSheet from "../../components/BottomSheet";
import Button from "../../components/Button";
import { formatDistance } from "../../lib/distance";
import { formatAmount } from "../../lib/formatPrice";
import { strings } from "../../lib/strings";
import { SpotPhoto } from "./RecommendedSpots";

// `distance` is in metres, or null while the user position is unknown.
export default function SpotSheet({spot,distance,onClose}){
    const navigate=useNavigate()
    return(
        // The spot name is content, not a sheet title, so it only labels the dialog.
        <BottomSheet handle ariaLabel={spot.name} onClose={onClose}>
            <div className="flex flex-col gap-3">
                <SpotPhoto spot={spot} className="aspect-video w-full rounded-md" iconSize={32}/>
                <h2 className="truncate text-heading">{spot.name}</h2>
                <div className="-mt-2 flex flex-col gap-1 text-body-sm text-ink-muted">
                    <div className="flex items-center gap-2">
                        <LocationRegular fontSize={16} aria-hidden="true" className="shrink-0"/>
                        <span className="truncate">{spot.district}</span>
                    </div>
                </div>
                <div className="flex items-baseline justify-between">
                    <span>
                        <span className="text-num-md text-ink">{formatAmount(spot.price)}</span>
                        <span className="text-body-sm text-ink-muted">{" "}{strings.common.perHour}</span>
                    </span>
                    {distance!==null&&<span className="text-body-sm text-ink-muted">{formatDistance(distance)}</span>}
                </div>
                {/* "Rezervovať" is look-only until the booking screen exists. */}
                <div className="flex flex-col">
                    <Button>{strings.map.reserve}</Button>
                    <Button variant="text" onClick={()=>navigate("/spots/"+spot.id)}>{strings.map.showDetail}</Button>
                </div>
            </div>
        </BottomSheet>
    )
}

import { LocationRegular } from "@fluentui/react-icons";
import { useNavigate } from "react-router-dom";

import BottomSheet from "../../components/BottomSheet";
import Button from "../../components/Button";
import { formatDistance } from "../../lib/distance";
import { formatAmount } from "../../lib/formatPrice";
import { strings } from "../../lib/strings";
import { formatArea } from "../spots/spotFormat";
import { SpotPhoto } from "./RecommendedSpots";

// The spot sheet (design.md, Spot sheet; mockup 1c): a full-width photo with the name and the district on it, then the price
// with the distance, then the two buttons. `distance` is in metres from the user, or null while the user position is unknown.
// `pin` is the selected pin, drawn by the parent above the scrim.
export default function SpotSheet({spot,distance,pin,onClosing,onClose}){
    const navigate=useNavigate()
    return(
        // The spot name is content, not a sheet title, so it only labels the dialog.
        <BottomSheet handle bleed ariaLabel={spot.name} overlay={pin} onClosing={onClosing} onClose={onClose}>
            <div className="relative text-on-ink">
                <SpotPhoto spot={spot} className="h-57.5 w-full" iconSize={32}/>
                <div aria-hidden="true" className="absolute inset-0 bg-photo-fade"/>
                <div className="absolute inset-x-5 bottom-4 flex flex-col gap-0.5">
                    <h2 className="truncate text-title font-extrabold">{spot.name}</h2>
                    <div className="truncate text-body-sm text-on-photo-muted">{formatArea(spot.district,spot.city)}</div>
                </div>
            </div>
            <div className="flex items-center justify-between px-5 pt-4">
                <span className="flex items-baseline gap-1.5">
                    <span className="text-num-sheet tnum">{formatAmount(spot.price)}</span>
                    <span className="text-body-sm text-ink-soft">{strings.common.perHour}</span>
                </span>
                {distance!==null&&(
                    <span className="flex h-8 items-center gap-1.5 rounded-full bg-surface-muted pl-2.25 pr-3 text-body-sm font-bold whitespace-nowrap">
                        <LocationRegular fontSize={16} aria-hidden="true" className="shrink-0"/>
                        {formatDistance(distance)}
                    </span>
                )}
            </div>
            <div className="flex flex-col gap-0.5 px-4 pt-3.5 pb-1">
                <Button onClick={()=>navigate("/spots/"+spot.id+"/book")}>{strings.map.reserve}</Button>
                <Button variant="text" className="h-13" onClick={()=>navigate("/spots/"+spot.id)}>{strings.map.showDetail}</Button>
            </div>
        </BottomSheet>
    )
}

import { ChevronLeftRegular } from "@fluentui/react-icons";

import { formatDistance } from "../../lib/distance";
import { strings } from "../../lib/strings";

// The top of 2a, 2b, 11f and 11g: the small photo and the name at the left, the back caret in a 32px grey circle at the right
// (44px tap area), greyed out while a payment runs. It sits outside the scrolling body, so it stays in place.
// It has no shadow: the white bar under it (term and days, or term and plate) continues it. `alone` adds one when there is no such bar.
export default function BookingHeader({spot,distance,onBack,backDisabled=false,alone=false}){
    return(
        <header className={"relative z-10 flex-none bg-surface pt-safe-top"+(alone?" shadow-bar":"")}>
            <div className="flex items-center gap-3 pt-2 pr-2.5 pb-3 pl-4">
                <span className="size-12 flex-none overflow-hidden rounded-thumb bg-surface-sunken">
                    {spot.photos[0]&&<img src={spot.photos[0]} alt="" className="size-full object-cover"/>}
                </span>
                <div className="min-w-0 flex-1">
                    <h1 className="truncate text-lead leading-5.5 font-bold tracking-section">{spot.name}</h1>
                    <p className="truncate text-body-sm text-ink-secondary">{spot.district+(distance===null?"":" · "+formatDistance(distance))}</p>
                </div>
                <button type="button" aria-label={strings.common.back} aria-disabled={backDisabled||undefined} onClick={backDisabled?undefined:onBack} className={"press flex size-touch shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"+(backDisabled?" opacity-35":"")}>
                    <span className="flex size-8 items-center justify-center rounded-full bg-surface-button">
                        <ChevronLeftRegular fontSize={18} aria-hidden="true"/>
                    </span>
                </button>
            </div>
        </header>
    )
}

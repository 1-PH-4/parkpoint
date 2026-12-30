import { ChevronRightRegular } from "@fluentui/react-icons";
import { Link } from "react-router-dom";

import { strings } from "../../lib/strings";
import { countText } from "./ownerFormat";

const t=strings.owner

// One spot on Prehľad (mockup 4a): photo, name (a green dot while a reservation is in progress) and today's reservations.
// It opens the timeline of the spot.
export default function SpotTodayCard({spot,count,live}){
    return(
        <Link
            to={"/owner/spots/"+spot.id+"/timeline"}
            aria-label={[spot.name,countText(count),live&&t.inProgress,t.openTimeline].filter(Boolean).join(", ")}
            className="press press-surface flex h-21 items-center gap-3 overflow-hidden rounded-md bg-surface pr-3 text-ink shadow-group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
            <img src={spot.photos[0]} alt="" className="h-full w-23 shrink-0 object-cover"/>
            <span className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
                <span className="flex max-w-full items-center gap-1.5 text-subhead font-bold">
                    <span className="truncate">{spot.name}</span>
                    {live&&<span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-success-on-dark"/>}
                </span>
                <span className="text-body-sm text-ink-muted">{countText(count)}</span>
            </span>
            <ChevronRightRegular fontSize={20} aria-hidden="true" className="shrink-0 text-ink-muted"/>
        </Link>
    )
}

import { BookmarkRegular } from "@fluentui/react-icons";

import { findSpots } from "../../api/spots";
import useSavedSpots from "../../hooks/useSavedSpots";
import { strings } from "../../lib/strings";
import { EmptyState } from "./BookingStates";
import SavedCard from "./SavedCard";

const t=strings.bookings

// Uložené (mockup 3d): the spots saved with the bookmark, the same list the bookmark on the spot detail changes.
// The lookup lives in api/spots.js (shortcut there).
export default function SavedTab(){
    const {ids,toggle}=useSavedSpots()
    const spots=findSpots(ids)

    if(spots.length===0) return <EmptyState icon={BookmarkRegular} title={t.emptySaved} hint={t.emptySavedHint}/>
    return(
        <div className="flex flex-col gap-3.5 px-4 pt-5 pb-4">
            {spots.map((spot)=><SavedCard key={spot.id} spot={spot} onRemove={()=>toggle(spot.id)}/>)}
        </div>
    )
}

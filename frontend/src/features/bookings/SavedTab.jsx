import { BookmarkRegular } from "@fluentui/react-icons";

import { mockSpots } from "../../api/mock/spots";
import useSavedSpots from "../../hooks/useSavedSpots";
import { strings } from "../../lib/strings";
import { EmptyState } from "./BookingStates";
import SavedCard from "./SavedCard";

const t=strings.bookings

// Uložené (mockup 3d): the spots saved with the bookmark, the same list the bookmark on the spot detail changes.
// shortcut: finds the spots in the mock list; becomes an api call with the backend.
export default function SavedTab(){
    const {ids,toggle}=useSavedSpots()
    const spots=ids.map((id)=>mockSpots.find((spot)=>spot.id===id)).filter(Boolean)

    if(spots.length===0) return <EmptyState icon={BookmarkRegular} title={t.emptySaved} hint={t.emptySavedHint}/>
    return(
        <div className="flex flex-col gap-3.5 px-4 pt-5 pb-4">
            {spots.map((spot)=><SavedCard key={spot.id} spot={spot} onRemove={()=>toggle(spot.id)}/>)}
        </div>
    )
}

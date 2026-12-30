import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LocationRegular } from "@fluentui/react-icons";

import Button from "../components/Button";
import OfflineBanner from "../components/OfflineBanner";
import ScreenHeader from "../components/ScreenHeader";
import { EmptyState, ErrorState } from "../features/bookings/BookingStates";
import { useOnline } from "../features/map/useMapData";
import DeleteSpotSheet from "../features/owner/DeleteSpotSheet";
import ListingCard from "../features/owner/ListingCard";
import useOwnerSpots from "../hooks/useOwnerSpots";
import { strings } from "../lib/strings";

const t=strings.owner

// Moje miesta (owner), 5a and 5b: the owner's listings, the row menu (Upraviť / Odstrániť) and the pinned "Pridať miesto".
// The list comes from the owner-spots store, so an edit made on another screen shows here at once.
// "Pridať miesto" opens the add-a-spot wizard (section 6); a published spot appears in this list.
export default function OwnerSpotsPage(){
    const online=useOnline()
    const navigate=useNavigate()
    const {spots,status,retry}=useOwnerSpots()
    const [menuId,setMenuId]=useState(null)
    const [deleting,setDeleting]=useState(null)

    let body
    if(status==="loading") body=(
        <div aria-hidden="true" className="flex flex-col gap-3.5 p-4">
            <div className="h-52 rounded-photo bg-skeleton motion-safe:animate-skeleton"/>
            <div className="h-52 rounded-photo bg-skeleton motion-safe:animate-skeleton"/>
        </div>
    )
    else if(status==="error") body=<ErrorState message={online?t.spotsError:t.offline} onRetry={online?retry:undefined}/>
    else if(!spots.length) body=<EmptyState icon={LocationRegular} title={t.spotsEmpty} hint={t.spotsEmptyHint}/>
    else body=(
        <div className="flex flex-col gap-3.5 p-4">
            {spots.map((spot)=>(
                <ListingCard
                    key={spot.id}
                    spot={spot}
                    menuOpen={menuId===spot.id}
                    onMenu={()=>setMenuId(menuId===spot.id?null:spot.id)}
                    onCloseMenu={()=>setMenuId(null)}
                    onDelete={()=>{setMenuId(null);setDeleting(spot)}}
                />
            ))}
        </div>
    )

    return(
        <div className="relative flex h-full flex-col bg-surface-muted">
            <ScreenHeader title={t.spotsTitle} owner/>
            {!online&&<OfflineBanner>{t.offline}</OfflineBanner>}
            <div className="min-h-0 flex-1 overflow-y-auto">{body}</div>
            <div className="flex flex-none flex-col border-t border-border bg-surface p-4">
                <Button onClick={()=>navigate("/owner/spots/new")}>{t.addSpot}</Button>
            </div>
            {deleting&&<DeleteSpotSheet spot={deleting} onClose={()=>setDeleting(null)}/>}
        </div>
    )
}

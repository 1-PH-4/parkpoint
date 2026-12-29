import { useNavigate, useParams } from "react-router-dom";

import { useOnline } from "../features/map/useMapData";
import SpotDetailView from "../features/spots/SpotDetailView";
import useSpot from "../features/spots/useSpot";
import useBack from "../hooks/useBack";
import useSavedSpots from "../hooks/useSavedSpots";

// Detail miesta, opened from a saved spot. No bottom navigation. "Rezervovať" adds a history entry, so Back returns here.
export default function SpotDetailPage(){
    const {id}=useParams()
    const navigate=useNavigate()
    const goBack=useBack("/bookings?tab=saved")
    const online=useOnline()
    const {spot,status,retry}=useSpot(id)
    const {isSaved,toggle}=useSavedSpots()

    return(
        <SpotDetailView
            spot={spot}
            status={status}
            online={online}
            saved={spot?isSaved(spot.id):false}
            onToggleSaved={()=>toggle(spot.id)}
            onBook={()=>navigate("/spots/"+spot.id+"/book")}
            onBack={goBack}
            onRetry={retry}
        />
    )
}

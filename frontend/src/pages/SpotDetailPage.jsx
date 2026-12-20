import { Navigate, useParams } from "react-router-dom";

import { mockSpots } from "../api/mock/spots";
import DetailHeader from "../components/DetailHeader";
import useBack from "../hooks/useBack";
import { distanceMeters } from "../lib/distance";
import { strings } from "../lib/strings";
import useCurrentPosition from "../features/map/useCurrentPosition";
import SpotDetail from "../features/spots/SpotDetail";

// Detail of the spot with the id from the URL. No bottom navigation, it opens on top of the map.
// shortcut: finds the spot in the mock list; becomes an api call with the backend.
export default function SpotDetailPage(){
    const {id}=useParams()
    const goBack=useBack("/map")
    // The distance from the user. useCurrentPosition shares the one location store with the map, so a detail opened from the map
    // has the position at once, and one opened from Uložené (the map never ran) makes the store look the position up itself.
    // It is a hook, so it stays above the early return below.
    const position=useCurrentPosition().position
    const spot=mockSpots.find((s)=>String(s.id)===id)
    if(!spot) return <Navigate to="/map" replace/>

    const distance=position?distanceMeters(position,spot.position):null

    return(
        <div className="flex h-full flex-col bg-surface-muted motion-safe:animate-fade-up">
            <DetailHeader title={strings.spotDetail.title} onBack={goBack}/>
            <div className="min-h-0 flex-1">
                <SpotDetail spot={spot} distance={distance}/>
            </div>
        </div>
    )
}

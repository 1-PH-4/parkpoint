import { MoreVerticalRegular } from "@fluentui/react-icons";
import { Navigate, useParams } from "react-router-dom";

import { mockSpots } from "../api/mock/spots";
import DetailHeader from "../components/DetailHeader";
import useBack from "../hooks/useBack";
import { distanceMeters } from "../lib/distance";
import { strings } from "../lib/strings";
import { getLocationSnapshot } from "../features/map/locationStore";
import SpotDetail from "../features/spots/SpotDetail";

// Detail of the spot with the id from the URL. No bottom navigation, it opens on top of the map.
// shortcut: finds the spot in the mock list; becomes an api call with the backend.
export default function SpotDetailPage(){
    const {id}=useParams()
    const goBack=useBack("/map")
    const spot=mockSpots.find((s)=>String(s.id)===id)
    if(!spot) return <Navigate to="/map" replace/>

    // The snapshot is only read, so this page never asks for the location itself; the distance shows
    // when the map has already found the position.
    const position=getLocationSnapshot().position
    const distance=position?distanceMeters(position,spot.position):null

    return(
        <div className="flex h-full flex-col bg-surface-muted motion-safe:animate-fade-up">
            <DetailHeader
                title={strings.spotDetail.title}
                onBack={goBack}
                right={
                    <button
                        type="button"
                        aria-label={strings.spotDetail.options}
                        aria-haspopup="menu"
                        className="flex size-touch shrink-0 items-center justify-center rounded-full active:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                    >
                        <MoreVerticalRegular fontSize={24} aria-hidden="true"/>
                    </button>
                }
            />
            <div className="min-h-0 flex-1">
                <SpotDetail spot={spot} distance={distance}/>
            </div>
        </div>
    )
}

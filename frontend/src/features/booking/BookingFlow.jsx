import { Outlet } from "react-router-dom";

import { distanceMeters } from "../../lib/distance";
import { getLocationSnapshot } from "../map/locationStore";
import { useOnline } from "../map/useMapData";
import useBooking from "./useBooking";
import useVehicles from "./useVehicles";

// Holds the state shared by the form (2b) and the summary (2c): the term, the vehicles and the distance.
// The two screens are child routes and read it with useOutletContext.
export default function BookingFlow({spot}){
    const online=useOnline()
    const booking=useBooking(spot)
    const vehicles=useVehicles(online)
    // Only read: this flow never asks for the location itself.
    const position=getLocationSnapshot().position
    const distance=position?distanceMeters(position,spot.position):null

    return(
        <div className="h-full bg-surface-muted motion-safe:animate-fade-up">
            <Outlet context={{spot,booking,vehicles,online,distance}}/>
        </div>
    )
}

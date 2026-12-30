import { useCallback, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";

import { distanceMeters } from "../../lib/distance";
import { getLocationSnapshot } from "../map/locationStore";
import { useOnline } from "../map/useMapData";
import useBooking from "./useBooking";
import useVehicles from "./useVehicles";

// Holds the state shared by the form (2b) and the summary (2c): the term, the vehicles and the distance.
// The screens are child routes and read it with useOutletContext.
export default function BookingFlow({spot}){
    const online=useOnline()
    // The time screen asks for the focus to come back to the time on the form; the form takes the request once.
    const timeFocus=useRef(false)
    const askTimeFocus=useCallback(()=>{timeFocus.current=true},[])
    const takeTimeFocus=useCallback(()=>{
        const asked=timeFocus.current
        timeFocus.current=false
        return asked
    },[])
    const booking=useBooking(spot)
    // "Rezervovať znova" passes the plate of the old reservation in the navigation state; the term is never passed.
    const vehicles=useVehicles(online,useLocation().state?.vehiclePlate)
    // Only read: this flow never asks for the location itself.
    const position=getLocationSnapshot().position
    const distance=position?distanceMeters(position,spot.position):null

    return(
        <div className="h-full bg-surface motion-safe:animate-fade-up">
            <Outlet context={{spot,booking,vehicles,online,distance,askTimeFocus,takeTimeFocus}}/>
        </div>
    )
}

import { Navigate, useParams } from "react-router-dom";

import { findSpot } from "../api/spots";
import BookingFlow from "../features/booking/BookingFlow";

// The booking flow of the spot with the id from the URL (child routes: the form and the summary).
// The lookup lives in api/spots.js (shortcut there).
export default function BookingPage(){
    const {id}=useParams()
    const spot=findSpot(id)
    if(!spot) return <Navigate to="/map" replace/>
    return <BookingFlow spot={spot}/>
}

import { Navigate, useParams } from "react-router-dom";

import { mockSpots } from "../api/mock/spots";
import BookingFlow from "../features/booking/BookingFlow";

// The booking flow of the spot with the id from the URL (child routes: the form and the summary).
// shortcut: finds the spot in the mock list; becomes an api call with the backend.
export default function BookingPage(){
    const {id}=useParams()
    const spot=mockSpots.find((s)=>String(s.id)===id)
    if(!spot) return <Navigate to="/map" replace/>
    return <BookingFlow spot={spot}/>
}

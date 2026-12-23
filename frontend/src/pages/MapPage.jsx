import { useSearchParams } from "react-router-dom";

import BookedMap from "../features/map/BookedMap";
import SpotMap from "../features/map/SpotMap";

// The map tab. With ?reservation=<id> (after payment) it shows the booked spot instead of the spots.
export default function MapPage(){
    const [params]=useSearchParams()
    const reservationId=params.get("reservation")
    return reservationId?<BookedMap key={reservationId} reservationId={reservationId}/>:<SpotMap/>
}

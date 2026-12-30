import { Navigate, useParams } from "react-router-dom";

import DetailHeader from "../components/DetailHeader";
import BookingDetail from "../features/bookings/BookingDetail";
import { ErrorState } from "../features/bookings/BookingStates";
import { detailVariant } from "../features/bookings/bookingTimes";
import useBookings from "../features/bookings/useBookings";
import { useOnline } from "../features/map/useMapData";
import useBack from "../hooks/useBack";
import { strings } from "../lib/strings";

const t=strings.bookings

// Detail of one reservation (3e in progress, 14a upcoming, 14b completed), opened from Aktuálne or História.
// No bottom navigation. A cancelled reservation has no screen in the mockup, so its address goes to História.
// shortcut: loads the whole list and picks one; becomes GET /api/reservations/:id with the backend.
export default function BookingDetailPage(){
    const {id}=useParams()
    const goBack=useBack("/bookings")
    const online=useOnline()
    const {bookings,status,retry}=useBookings(online)
    const booking=bookings.find((b)=>String(b.id)===id)

    if(booking&&detailVariant(booking)===null) return <Navigate to="/bookings?tab=history" replace/>

    let body
    if(booking) body=<BookingDetail booking={booking} onBack={goBack}/>
    else if(status==="loading") body=online?<div aria-hidden="true" className="h-55 bg-skeleton motion-safe:animate-skeleton"/>:<ErrorState message={t.offline}/>
    else if(status==="error") body=<ErrorState message={t.error} onRetry={retry}/>
    else body=<ErrorState message={t.notFound}/>

    return(
        // relative: the cancel sheet fills this page. The loaded detail draws its own header and photo (PhotoScreen).
        <div className="relative flex h-full flex-col bg-surface motion-safe:animate-fade-up">
            {!booking&&<DetailHeader title={t.detail.title} onBack={goBack}/>}
            <div className="min-h-0 flex-1">{body}</div>
        </div>
    )
}

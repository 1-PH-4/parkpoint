import { useParams } from "react-router-dom";

import DetailHeader from "../components/DetailHeader";
import { ErrorState } from "../features/bookings/BookingStates";
import { useOnline } from "../features/map/useMapData";
import OwnerReservationDetail from "../features/owner/OwnerReservationDetail";
import useOwnerOverview, { detailVariant } from "../features/owner/useOwnerOverview";
import useBack from "../hooks/useBack";
import { strings } from "../lib/strings";

const t=strings.owner

// Detail of one reservation for the owner (4b in progress, 4c upcoming), opened from Prehľad. No bottom navigation.
// A finished reservation has no screen in the mockup, so it ends in "not found".
// shortcut: loads the whole overview and picks one; becomes GET /api/owner/reservations/:id with the backend.
export default function OwnerReservationPage(){
    const {id}=useParams()
    const goBack=useBack("/owner")
    const online=useOnline()
    const {reservations,status,retry}=useOwnerOverview(online)
    const reservation=reservations.find((r)=>String(r.id)===id)
    const variant=reservation&&detailVariant(reservation)

    let body
    if(variant) body=<OwnerReservationDetail reservation={reservation} variant={variant}/>
    else if(status==="loading") body=online?<div aria-hidden="true" className="m-4 h-72 rounded-photo bg-border motion-safe:animate-skeleton"/>:<ErrorState message={t.offline}/>
    else if(status==="error") body=<ErrorState message={t.error} onRetry={retry}/>
    else body=<ErrorState message={t.reservation.notFound}/>

    return(
        <div className="flex h-full flex-col bg-surface-muted motion-safe:animate-fade-up">
            <DetailHeader title={t.reservation.title} onBack={goBack} owner/>
            <div className="min-h-0 flex-1 overflow-y-auto">{body}</div>
        </div>
    )
}

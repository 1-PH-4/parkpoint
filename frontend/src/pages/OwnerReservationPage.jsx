import { Navigate, useLocation, useParams } from "react-router-dom";

import DetailHeader from "../components/DetailHeader";
import { ErrorState } from "../features/bookings/BookingStates";
import { useOnline } from "../features/map/useMapData";
import useOwnerOverview from "../features/owner/useOwnerOverview";
import useBack from "../hooks/useBack";
import { localDate } from "../lib/formatDate";
import { strings } from "../lib/strings";

const t=strings.owner

// The old address of one reservation (/owner/reservations/:id, for example from a notification): it opens the timeline of
// the spot on the day of the reservation, with the reservation open.
export default function OwnerReservationPage(){
    const {id}=useParams()
    const {key}=useLocation()
    const goBack=useBack("/owner")
    const online=useOnline()
    const {reservations,status,retry}=useOwnerOverview(online)
    const found=reservations.find((r)=>String(r.id)===id)

    // `direct`: nothing of the app is behind this entry, so Back on the timeline has to lead to Prehľad.
    if(found) return <Navigate replace state={{direct:key==="default"}} to={"/owner/spots/"+found.spot_id+"/timeline?date="+localDate(found.starts_at)+"&reservation="+found.id}/>

    let body
    if(status==="loading") body=online?<div aria-hidden="true" className="m-4 h-72 rounded-md bg-skeleton motion-safe:animate-skeleton"/>:<ErrorState message={t.offline}/>
    else if(status==="error") body=<ErrorState message={t.error} onRetry={retry}/>
    else body=<ErrorState message={t.reservation.notFound}/>

    return(
        <div className="flex h-full flex-col bg-surface-muted">
            <DetailHeader title={t.reservation.name} onBack={goBack} owner/>
            <div className="min-h-0 flex-1 overflow-y-auto">{body}</div>
        </div>
    )
}

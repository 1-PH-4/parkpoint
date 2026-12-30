import { useState, useSyncExternalStore } from "react";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";

import { getNow } from "../api/clock";
import { getAvailability, subscribeAvailability } from "../api/ownerAvailability";
import DetailHeader from "../components/DetailHeader";
import OfflineBanner from "../components/OfflineBanner";
import { ErrorState } from "../features/bookings/BookingStates";
import { useOnline } from "../features/map/useMapData";
import DayTimeline from "../features/owner/DayTimeline";
import ReservationSheet from "../features/owner/ReservationSheet";
import TimelineHeader from "../features/owner/TimelineHeader";
import useOwnerOverview from "../features/owner/useOwnerOverview";
import { dayTimeline } from "../features/owner/dayTimelineData";
import { localDate } from "../lib/formatDate";
import { strings } from "../lib/strings";

const t=strings.owner
const validDate=(text)=>/^\d{4}-\d\d-\d\d$/.test(text??"")&&!Number.isNaN(Date.parse(text))

// The timeline of one spot (mockups 4b to 4f): /owner/spots/:id/timeline?date=...&reservation=...
// The open reservation is part of the address, so the phone's Back button closes its sheet. Changing the day replaces the
// history entry, so Back from the timeline still leads to Prehľad.
export default function OwnerTimelinePage(){
    const {id}=useParams()
    const [params,setParams]=useSearchParams()
    const {key,state}=useLocation()
    const navigate=useNavigate()
    const online=useOnline()
    const {spots,reservations,status,retry}=useOwnerOverview(online)
    const calendar=useSyncExternalStore(subscribeAvailability,()=>getAvailability(id))
    const today=localDate(getNow())
    const date=validDate(params.get("date"))?params.get("date"):today
    // `direct`: the app was opened on this screen, so there is nothing to go back to.
    const [direct]=useState(()=>key==="default"||!!state?.direct)

    const back=()=>direct?navigate("/owner",{replace:true}):navigate(-1)
    const selectDay=(next)=>setParams({date:next},{replace:true,state:{direct}})
    const openSheet=(reservation)=>setParams({date,reservation:reservation.id},{state:{direct,pushed:true}})
    const closeSheet=()=>state?.pushed?navigate(-1):setParams({date},{replace:true,state:{direct}})

    const spot=spots.find((s)=>String(s.id)===id)
    const own=reservations.filter((r)=>String(r.spot_id)===id)
    const open=own.find((r)=>String(r.id)===params.get("reservation"))

    if(!spot){
        let body
        if(status==="loading") body=online?<div aria-hidden="true" className="m-4 h-72 rounded-md bg-skeleton motion-safe:animate-skeleton"/>:<ErrorState message={t.offline}/>
        else if(status==="error") body=<ErrorState message={t.error} onRetry={retry}/>
        else body=<ErrorState message={t.edit.notFound}/>
        return(
            <div className="flex h-full flex-col bg-surface-muted">
                <DetailHeader title={t.spotsTitle} onBack={back} owner/>
                <div className="min-h-0 flex-1 overflow-y-auto">{body}</div>
            </div>
        )
    }

    const day=(shown)=>dayTimeline(calendar,own,shown)
    return(
        <div className="relative flex h-full flex-col bg-surface-muted">
            <TimelineHeader
                spot={spot} date={date} today={today} onBack={back} onSelect={selectDay}
                isClosed={(shown)=>day(shown).segments.length===0}
                isReserved={(shown)=>day(shown).reserved}
            />
            {!online&&<OfflineBanner>{t.offline}</OfflineBanner>}
            <DayTimeline key={date} date={date} {...day(date)} onOpen={openSheet}/>
            {open&&<ReservationSheet key={open.id} reservation={open} onClose={closeSheet}/>}
        </div>
    )
}

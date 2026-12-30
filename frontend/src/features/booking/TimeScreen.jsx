import { useEffect, useRef, useState } from "react";
import { Navigate, useOutletContext } from "react-router-dom";

import Button from "../../components/Button";
import DetailHeader from "../../components/DetailHeader";
import OfflineBanner from "../../components/OfflineBanner";
import useBack from "../../hooks/useBack";
import { calcPrice } from "../../lib/bookingPrice";
import { termMinutes } from "../../lib/formatDate";
import { strings } from "../../lib/strings";
import { fitTerm } from "../../lib/timeline";
import StickyBar from "./StickyBar";
import TimeAxis from "./TimeAxis";
import useClockTick from "./useClockTick";

const t=strings.booking

// Výber času (12e), its own route, so the phone's back button works like the back arrow.
// The choice is a draft: only "Potvrdiť" writes it to the booking.
export default function TimeScreen(){
    const {spot,booking,online,askTimeFocus}=useOutletContext()
    const {term,intervals,axisWindows,tick}=booking
    const goBack=useBack("/spots/"+spot.id+"/book")
    const [picked,setPicked]=useState(term)
    const screenRef=useRef(null)
    useClockTick(tick)

    useEffect(()=>{
        askTimeFocus() // the booking form gives the focus back to the time
        screenRef.current?.focus({preventScroll:true})
    },[askTimeFocus])

    if(!term) return <Navigate to={"/spots/"+spot.id+"/book"} replace/>

    // A start that has passed meanwhile moves on with the clock.
    const draft=fitTerm(intervals,picked)??term
    const confirm=()=>{
        booking.setTimes({from:draft.from,to:draft.to})
        goBack()
    }

    return(
        <div
            ref={screenRef}
            role="region"
            aria-label={t.timeTitle}
            tabIndex={-1}
            onKeyDown={(event)=>event.key==="Escape"&&goBack()}
            className="flex h-full flex-col bg-surface-muted outline-none"
        >
            <div className="relative z-20 flex-none shadow-bar">
                <DetailHeader title={t.timeTitle} onBack={goBack}/>
            </div>
            {!online&&<OfflineBanner>{t.offline}</OfflineBanner>}
            {/* No windows left today: the next tick moves the term to another day. */}
            {axisWindows.length
                ?<TimeAxis windows={axisWindows} free={intervals} term={draft} onChange={setPicked}/>
                :<div className="flex-1"/>}
            <StickyBar amount={calcPrice(spot.price,termMinutes(draft.date,draft.from,draft.to)).total} note={t.withFee}>
                <Button onClick={confirm}>{t.confirm}</Button>
            </StickyBar>
        </div>
    )
}

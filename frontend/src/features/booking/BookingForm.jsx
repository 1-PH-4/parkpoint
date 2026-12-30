import { CalendarCancelRegular, ChevronDownRegular } from "@fluentui/react-icons";
import { useCallback, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";

import { getNow } from "../../api/clock";
import Button from "../../components/Button";
import OfflineBanner from "../../components/OfflineBanner";
import useBack from "../../hooks/useBack";
import { localDate, sevenDays, termMinutes } from "../../lib/formatDate";
import { strings } from "../../lib/strings";
import DayStrip from "../spots/DayStrip";
import { formatDayLine, formatWindow } from "./bookingFormat";
import BookingHeader from "./BookingHeader";
import DatePopover from "./DatePopover";
import StickyBar from "./StickyBar";
import useClockTick from "./useClockTick";
import VehicleSection from "./VehicleSection";

const t=strings.booking

const time="press flex items-center gap-1.5 rounded-sm tnum whitespace-nowrap text-time-fit focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"

// Rezervovať (2a): the time, the day and the vehicle. Only free times are offered, so the end is always after the start.
export default function BookingForm(){
    const {spot,booking,vehicles,online,distance,takeTimeFocus}=useOutletContext()
    const {term,taken,price,tick}=booking
    const [calendarOpen,setCalendarOpen]=useState(false)
    const navigate=useNavigate()
    const goBack=useBack("/spots/"+spot.id)
    useClockTick(tick)
    // Back from the time screen, the focus returns to the time that opened it.
    const timeRef=useCallback((node)=>{
        if(node&&takeTimeFocus()) node.focus({preventScroll:true})
    },[takeTimeFocus])

    const header=<BookingHeader spot={spot} distance={distance} onBack={goBack} alone={!term}/>

    if(!term){
        return(
            <div className="flex h-full flex-col bg-surface-muted">
                {header}
                <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center">
                    <span className="flex size-18 items-center justify-center rounded-full bg-surface-sunken text-ink-muted">
                        <CalendarCancelRegular fontSize={32} aria-hidden="true"/>
                    </span>
                    <p className="max-w-65 text-heading">{t.noFreeDate}</p>
                    <p className="text-body-sm text-ink-muted">{t.noFreeDateHint}</p>
                </div>
            </div>
        )
    }

    const now=getNow()
    const today=localDate(now)
    const days=sevenDays(today).map((day)=>{
        const available=booking.dayState(day.date)==="free"
        return{...day,available,info:available?"":t.busyDay}
    })
    const ready=online&&vehicles.status==="ready"

    return(
        <div className="relative flex h-full flex-col bg-surface-muted">
            {header}
            {!online&&<OfflineBanner>{t.offline}</OfflineBanner>}
            <main className="min-h-0 flex-1 overflow-y-auto pb-4">
                {/* The white top bar goes on: term, days and "Vybrať iný dátum", full width. */}
                <section className="bg-surface pb-4 shadow-bar">
                    <div className="px-4 pt-2.25">
                        <h2 className="text-label text-ink-secondary">{t.chooseTime}</h2>
                        <button ref={timeRef} type="button" aria-label={t.changeTime.replace("{time}",formatWindow(term.from,term.to))} onClick={()=>navigate("/spots/"+spot.id+"/book/time")} className={time}>
                            {formatWindow(term.from,term.to)}
                            <ChevronDownRegular fontSize={18} aria-hidden="true" className="text-ink-secondary"/>
                        </button>
                    </div>
                    <p className="px-4 text-lead text-ink-secondary">{formatDayLine(term.date,termMinutes(term.date,term.from,term.to))}</p>
                    <div className="px-4 pt-4.5 pb-3">
                        <DayStrip days={days} selected={term.date} onSelect={booking.setDate} label={t.daysLabel}/>
                    </div>
                    <div className="px-4">
                        <DatePopover value={term.date} today={today} dayState={booking.dayState} open={calendarOpen} onOpenChange={setCalendarOpen} onChange={booking.setDate}/>
                    </div>
                </section>
                {taken&&<p role="alert" className="mx-4 mt-3 rounded-md bg-danger-surface p-4 text-body-sm">{t.taken}</p>}

                <div className="px-gutter pt-6">
                    <VehicleSection vehicles={vehicles}/>
                </div>
            </main>
            <StickyBar amount={price.total} note={t.withFee}>
                <Button disabled={!ready} onClick={()=>navigate("/spots/"+spot.id+"/book/summary")}>{t.continue}</Button>
            </StickyBar>
        </div>
    )
}

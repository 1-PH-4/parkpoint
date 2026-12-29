import { CalendarCancelRegular, ChevronDownRegular } from "@fluentui/react-icons";
import { useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";

import { toTime } from "../../api/availability";
import { getNow } from "../../api/clock";
import Button from "../../components/Button";
import OfflineBanner from "../../components/OfflineBanner";
import useBack from "../../hooks/useBack";
import { localDate, sevenDays } from "../../lib/formatDate";
import { strings } from "../../lib/strings";
import DayStrip from "../spots/DayStrip";
import { formatDayDate, formatDayLine } from "./bookingFormat";
import BookingHeader from "./BookingHeader";
import DatePopover from "./DatePopover";
import StickyBar from "./StickyBar";
import TimeGridSheet from "./TimeGridSheet";
import VehicleSection from "./VehicleSection";

const t=strings.booking

const time="press flex items-center gap-0.75 rounded-sm tnum text-time-fit focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"

// Rezervovať (2a): the time, the day and the vehicle. Only free times are offered, so the end is always after the start.
export default function BookingForm(){
    const {spot,booking,vehicles,online,distance}=useOutletContext()
    const {term,intervals,taken,price,tick}=booking
    const navigate=useNavigate()
    const goBack=useBack("/spots/"+spot.id)
    const [sheet,setSheet]=useState(null) // "from" | "to"

    useEffect(()=>{
        tick()
        const timer=setInterval(tick,15000)
        return()=>clearInterval(timer)
    },[tick])

    const header=<BookingHeader spot={spot} distance={distance} onBack={goBack}/>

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
                <section className="mx-4 mt-4 rounded-lg bg-surface pb-4 shadow-group">
                    <div className="flex items-center gap-2.5 px-4 pt-3.5 whitespace-nowrap">
                        <button type="button" aria-haspopup="dialog" aria-label={t.changeStart.replace("{time}",toTime(term.from))} onClick={()=>setSheet("from")} className={time}>
                            {toTime(term.from)}
                            <ChevronDownRegular fontSize={18} aria-hidden="true" className="text-ink-secondary"/>
                        </button>
                        <span aria-hidden="true" className="text-time-fit">–</span>
                        <button type="button" aria-haspopup="dialog" aria-label={t.changeEnd.replace("{time}",toTime(term.to))} onClick={()=>setSheet("to")} className={time}>
                            {toTime(term.to)}
                            <ChevronDownRegular fontSize={18} aria-hidden="true" className="text-ink-secondary"/>
                        </button>
                    </div>
                    <p className="px-4 text-lead text-ink-secondary">{formatDayLine(term.date,term.to-term.from)}</p>
                    <div className="px-4 pt-4.5 pb-3">
                        <DayStrip days={days} selected={term.date} onSelect={booking.setDate} label={t.daysLabel}/>
                    </div>
                    <DatePopover value={term.date} today={today} dayState={booking.dayState} onChange={booking.setDate}/>
                </section>
                {taken&&<p role="alert" className="mx-4 mt-3 rounded-md bg-danger-surface p-4 text-body-sm">{t.taken}</p>}

                <div className="px-gutter pt-6">
                    <VehicleSection vehicles={vehicles}/>
                </div>
            </main>
            <StickyBar amount={price.total} note={t.withFee}>
                <Button disabled={!ready} onClick={()=>navigate("/spots/"+spot.id+"/book/summary")}>{t.continue}</Button>
            </StickyBar>

            {sheet&&(
                <TimeGridSheet
                    side={sheet}
                    subtitle={formatDayDate(term.date)}
                    intervals={intervals}
                    term={term}
                    onConfirm={booking.setTimes}
                    onClose={()=>setSheet(null)}
                />
            )}
        </div>
    )
}

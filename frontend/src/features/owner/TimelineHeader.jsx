import { CalendarLtrRegular, ChevronLeftRegular } from "@fluentui/react-icons";
import { useRef, useState } from "react";

import DatePicker from "../../components/DatePicker";
import PickerWindow from "../../components/PickerWindow";
import { formatShortDate, sevenDays } from "../../lib/formatDate";
import { strings } from "../../lib/strings";
import WeekStrip from "./WeekStrip";

const t=strings.owner.timeline
const round="press flex size-touch shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"

// Back, name and address of the spot, the calendar (last, this and next month) and the seven days (mockups 4b, 4d).
// The calendar button is black while the shown date is not one of the seven days.
export default function TimelineHeader({spot,date,today,isClosed,isReserved,onSelect,onBack}){
    const [open,setOpen]=useState(false)
    const buttonRef=useRef(null)
    const week=sevenDays(today).map((day)=>({...day,closed:isClosed(day.date),reserved:isReserved(day.date)}))
    const outside=!week.some((day)=>day.date===date)

    const close=()=>{
        setOpen(false)
        buttonRef.current?.focus({preventScroll:true})
    }

    return(
        <header className="relative z-10 flex-none bg-surface pt-safe-top shadow-bar">
            <div className="flex h-15 items-center gap-1 pr-4 pl-1.5">
                <button type="button" onClick={onBack} aria-label={strings.common.back} className={round+" active:bg-surface-active"}>
                    <ChevronLeftRegular fontSize={24} aria-hidden="true"/>
                </button>
                <div className="min-w-0 flex-1">
                    <h1 className="truncate text-title-section font-bold tracking-section">{spot.name}</h1>
                    <p className="truncate text-body-sm text-ink-secondary">{[spot.address,spot.city].filter(Boolean).join(", ")}</p>
                </div>
                <button
                    ref={buttonRef}
                    type="button"
                    aria-haspopup="dialog"
                    aria-expanded={open}
                    aria-label={outside?t.chosenDate.replace("{date}",formatShortDate(date+"T12:00:00Z")):t.chooseDate}
                    onClick={()=>setOpen(!open)}
                    className={round+" "+(outside?"bg-ink-fill text-on-ink":"bg-surface-button")}
                >
                    <CalendarLtrRegular fontSize={24} aria-hidden="true"/>
                </button>
            </div>
            {/* Takes the tap outside, so that tap only closes and presses nothing under it. */}
            {open&&<div aria-hidden="true" onClick={close} className="fixed inset-0 z-20"/>}
            <div className="relative z-30 mx-4">
                {open&&(
                    <PickerWindow label={strings.booking.datePicker} onClose={close} closeOnOutsideTap={false}>
                        <DatePicker bare value={date} today={today} monthRange={1} struck={isClosed} reserved={isReserved} onChange={(next)=>{onSelect(next);close()}}/>
                    </PickerWindow>
                )}
            </div>
            <WeekStrip days={week} selected={date} today={today} onSelect={onSelect}/>
        </header>
    )
}

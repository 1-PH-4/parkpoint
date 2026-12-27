import { CalendarRegular, CheckmarkRegular } from "@fluentui/react-icons";
import { useRef, useState } from "react";

import DatePicker from "../../components/DatePicker";
import PickerWindow from "../../components/PickerWindow";
import { sevenDays } from "../../lib/formatDate";
import { PICK_CLOSE_MS } from "../../lib/pickDelay";
import { strings } from "../../lib/strings";
import { formatDayDate } from "./bookingFormat";

const t=strings.booking

// "Vybrať iný dátum" and its small calendar (mockup 12d), the same window as the date field of the map filter.
// A tap on a day selects it and closes; a tap outside or Escape closes without a change.
// A date that is not in the day strip turns the button black (mockup 2e): it is then the only place that shows the choice.
// The parent gives the box its width: the window is as wide as this component.
export default function DatePopover({value,today,dayState,onChange}){
    // Two states, as in the filter sheet: `open` is what the user asked for, `mounted` keeps the window until its closing animation ends.
    const [open,setOpen]=useState(false)
    const [mounted,setMounted]=useState(false)
    const buttonRef=useRef(null)
    const timer=useRef(null)
    // Worked out on every render from the date itself, so it cannot disagree with the strip.
    const outside=!sevenDays(today).some((day)=>day.date===value)
    const Icon=outside?CheckmarkRegular:CalendarRegular

    const show=()=>{
        clearTimeout(timer.current)
        setOpen(true)
        setMounted(true)
    }
    const close=()=>{
        clearTimeout(timer.current)
        setOpen(false)
        buttonRef.current?.focus({preventScroll:true})
    }
    const pick=(date)=>{
        onChange(date)
        clearTimeout(timer.current)
        timer.current=setTimeout(close,PICK_CLOSE_MS) // a short pause, so the choice is seen
    }

    return(
        <>
            {/* Invisible, not dimmed: it takes the tap outside, so that tap only closes and does not press what is under it. */}
            {open&&<div aria-hidden="true" onClick={close} className="fixed inset-0 z-20"/>}
            <div className={"relative "+(mounted?"z-30":"")}>
                <div className="px-3">
                    <button
                        ref={buttonRef}
                        type="button"
                        aria-haspopup="dialog"
                        aria-expanded={open}
                        aria-label={outside?t.otherDateChosen.replace("{date}",formatDayDate(value).toLowerCase()):undefined}
                        onClick={open?close:show}
                        className={"press flex h-touch w-full items-center justify-center gap-2 rounded-full border-2 text-button-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink "+(open?"border-border-selected ":"border-transparent ")+(outside?"bg-ink text-on-ink active:bg-ink-muted":"bg-surface-button")}
                    >
                        <Icon fontSize={20} aria-hidden="true"/>
                        {t.otherDate}
                    </button>
                </div>
                {mounted&&(
                    <PickerWindow below label={t.datePicker} onClose={close} closeOnOutsideTap={false} closing={!open} onExited={()=>setMounted(false)}>
                        <DatePicker bare value={value} today={today} dayState={dayState} onChange={pick}/>
                    </PickerWindow>
                )}
            </div>
        </>
    )
}

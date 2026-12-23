import { ClockRegular } from "@fluentui/react-icons";
import { useEffect, useRef, useState } from "react";

import BottomSheet from "../../components/BottomSheet";
import Button from "../../components/Button";
import PickerField from "../../components/PickerField";
import PickerWindow from "../../components/PickerWindow";
import Switch from "../../components/Switch";
import TimeWheel from "../../components/TimeWheel";
import { strings } from "../../lib/strings";
import { ALL_DAY, isAllDay } from "../../lib/timeWindow";

const t=strings.owner.windowSheet
const DEFAULT_TIMES={from:"09:00",to:"17:00"} // what Od and Do show for a window that was saved as the whole day

// The window sheet of 13a (regular window) and 13b (one-off window): a title, a line under it, the fields Od and Do and the primary button.
// Od and Do open the picker window with the time wheel (12c). The sheet keeps its own from/to; `onSave({from,to})` gets them
// and the parent decides where they go (into the weekly draft, or into the calendar). "HH:MM" strings: a Do earlier than Od means the next day.
export default function WindowSheet({title,subtitle,from,to,saveLabel,onSave,onClose}){
    const [allDay,setAllDay]=useState(()=>isAllDay({from,to}))
    const [time,setTime]=useState(()=>isAllDay({from,to})?DEFAULT_TIMES:{from,to})
    const [open,setOpen]=useState(null) // null, "from" or "to"
    const refs={from:useRef(null),to:useRef(null)}
    const fieldsRef=useRef(null)

    const closeWindow=()=>{
        const name=open
        setOpen(null)
        requestAnimationFrame(()=>refs[name]?.current?.focus())
    }
    const toggle=(name)=>open===name?closeWindow():setOpen(name)

    // While the wheel is open, a tap outside the two fields only closes it. It waits for the "click" (finger up), not "pointerdown",
    // and stops it on the way down (`true` = capture phase), so the scrim and the buttons under the finger never get it.
    // A field keeps its own tap, so the other field switches the wheel at once.
    useEffect(()=>{
        if(!open) return
        const handle=(event)=>{
            if([...fieldsRef.current.children].some((field)=>field.contains(event.target))) return
            event.stopPropagation()
            setOpen(null)
            refs[open].current.focus({preventScroll:true})
        }
        document.addEventListener("click",handle,true)
        return()=>document.removeEventListener("click",handle,true)
    })
    const field=(name,label)=>(
        <PickerField
            ref={refs[name]}
            label={label}
            value={time[name]}
            note={name==="to"&&(time.to<time.from||isAllDay(time))?strings.owner.availabilityScreen.nextDay:undefined}
            icon={ClockRegular}
            disabled={allDay}
            open={open===name}
            onClick={()=>toggle(name)}
        >
            {open===name&&(
                <PickerWindow label={t.pickTime} onClose={closeWindow} closeOnOutsideTap={false}>
                    {/* key: the wheel reads its value only on mount, so each field gets a fresh wheel. */}
                    <TimeWheel key={name} rows={3} label={label} value={time[name]} onChange={(value)=>setTime((current)=>({...current,[name]:value}))}/>
                </PickerWindow>
            )}
        </PickerField>
    )

    return(
        // onDismiss: Escape and a drag down close only the wheel while it is open.
        <BottomSheet title={title} handle onDismiss={open?closeWindow:undefined} onClose={onClose}>
            {(close)=>(
                <div className="flex flex-col pt-2 pb-4">
                    <p className="text-body-sm text-ink-muted">{subtitle}</p>
                    <div className="mt-4 flex min-h-touch items-center justify-between">
                        <span className="text-body">{strings.common.allDay}</span>
                        <Switch checked={allDay} onChange={setAllDay} label={strings.common.allDay}/>
                    </div>
                    {/* "Celý deň" only disables the fields, so the sheet keeps its height and the times stay readable. */}
                    <div ref={fieldsRef} className="mt-2 grid grid-cols-2 gap-3">
                        {field("from",t.from)}
                        {field("to",t.to)}
                    </div>
                    <div className="mt-6 flex flex-col gap-2">
                        <Button disabled={!allDay&&time.from===time.to&&!isAllDay(time)} onClick={()=>{onSave(allDay?ALL_DAY:time);close()}}>{saveLabel}</Button>
                        <Button variant="text" onClick={close}>{t.back}</Button>
                    </div>
                </div>
            )}
        </BottomSheet>
    )
}

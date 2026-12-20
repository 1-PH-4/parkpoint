import { ClockRegular } from "@fluentui/react-icons";
import { useRef, useState } from "react";

import BottomSheet from "../../components/BottomSheet";
import Button from "../../components/Button";
import PickerField from "../../components/PickerField";
import PickerWindow from "../../components/PickerWindow";
import TimeWheel from "../../components/TimeWheel";
import { strings } from "../../lib/strings";

const t=strings.owner.windowSheet

// The window sheet of 13a (regular window) and 13b (one-off window): a title, a line under it, the fields Od and Do and the primary button.
// Od and Do open the picker window with the time wheel (12c). The sheet keeps its own from/to; `onSave({from,to})` gets them
// and the parent decides where they go (into the weekly draft, or into the calendar). "HH:MM" strings: a Do earlier than Od means the next day.
export default function WindowSheet({title,subtitle,from,to,saveLabel,onSave,onClose}){
    const [time,setTime]=useState({from,to})
    const [open,setOpen]=useState(null) // null, "from" or "to"
    const refs={from:useRef(null),to:useRef(null)}

    const closeWindow=()=>{
        const name=open
        setOpen(null)
        requestAnimationFrame(()=>refs[name]?.current?.focus())
    }
    const toggle=(name)=>open===name?closeWindow():setOpen(name)
    const field=(name,label)=>(
        <PickerField
            ref={refs[name]}
            label={label}
            value={time[name]}
            note={name==="to"&&time.to<time.from?strings.owner.availabilityScreen.nextDay:undefined}
            icon={ClockRegular}
            open={open===name}
            onClick={()=>toggle(name)}
        >
            {open===name&&(
                <PickerWindow label={t.pickTime} onClose={closeWindow}>
                    {/* key: the wheel reads its value only on mount, so each field gets a fresh wheel. */}
                    <TimeWheel key={name} label={label} value={time[name]} onChange={(value)=>setTime((current)=>({...current,[name]:value}))}/>
                </PickerWindow>
            )}
        </PickerField>
    )

    return(
        <BottomSheet title={title} handle onClose={onClose}>
            {(close)=>(
                <div className="flex flex-col pt-2 pb-4">
                    <p className="text-body-sm text-ink-muted">{subtitle}</p>
                    <div className="mt-4 grid grid-cols-2 gap-3">
                        {field("from",t.from)}
                        {field("to",t.to)}
                    </div>
                    <div className="mt-6 flex flex-col gap-2">
                        <Button disabled={time.from===time.to} onClick={()=>{onSave(time);close()}}>{saveLabel}</Button>
                        <Button variant="text" onClick={close}>{t.back}</Button>
                    </div>
                    {/* The sheet sits at the bottom edge, so the wheel under the field would run off the screen: while it is open the sheet gets taller. */}
                    {open&&<div aria-hidden="true" className="h-24"/>}
                </div>
            )}
        </BottomSheet>
    )
}

import { useEffect, useRef, useState } from "react";

import { APP_NOW } from "../../api/clock";
import BottomSheet from "../../components/BottomSheet";
import Button from "../../components/Button";
import DatePicker from "../../components/DatePicker";
import Input from "../../components/Input";
import PickerField from "../../components/PickerField";
import PickerWindow from "../../components/PickerWindow";
import SegmentedControl from "../../components/SegmentedControl";
import TimeWheel from "../../components/TimeWheel";
import { dayDiff, formatDay, localDate } from "../../lib/formatDate";
import { PICK_CLOSE_MS } from "../../lib/pickDelay";
import { strings } from "../../lib/strings";
import { nextStart } from "./useFilters";

const typeOptions=[
    {value:"all",label:strings.filters.all},
    {value:"outdoor",label:strings.filters.outdoor},
    {value:"covered",label:strings.filters.covered},
]

// "Dnes", "Zajtra", otherwise "pia 27. 11."
function dateText(date){
    const iso=date+"T12:00:00Z"
    const diff=dayDiff(iso,APP_NOW)
    if(diff===0) return strings.filters.today
    if(diff===1) return strings.filters.tomorrow
    return formatDay(iso,APP_NOW)
}

export default function FilterSheet({filters,onClosing,onClose}){
    const {draft,update,apply,reset,setDate,setFrom,setTo,tick}=filters
    const text=strings.filters
    // Which picker window is open: null, "date", "from" or "to". Only one at a time.
    const [open,setOpen]=useState(null)
    // The time the wheel shows while it turns. It reaches the draft when the window closes, so the time rules run once, not on every turn.
    const [pending,setPending]=useState(null)
    // The calendar window stays mounted after closing until its animation has played.
    const [dateMounted,setDateMounted]=useState(false)
    const closeTimer=useRef(null) // the pause between a tap on a day and the closing
    useEffect(()=>()=>clearTimeout(closeTimer.current),[])
    // While the sheet is open, a start that passes moves on (design.md, Filtre).
    useEffect(()=>{
        const timer=setInterval(tick,15000)
        return()=>clearInterval(timer)
    },[tick])
    const fieldRefs={date:useRef(null),from:useRef(null),to:useRef(null)}

    const commit=()=>{
        clearTimeout(closeTimer.current) // any other way of leaving the calendar cancels its delayed closing
        if(pending!==null){
            if(open==="from") setFrom(pending)
            if(open==="to") setTo(pending)
        }
        setPending(null)
    }

    // Close the window and give the focus back to its field.
    const closeWindow=()=>{
        const name=open
        commit()
        setOpen(null)
        requestAnimationFrame(()=>fieldRefs[name]?.current?.focus())
    }

    // A tap on a field opens its window, moves the window there from another field, or closes it.
    const toggle=(name)=>{
        if(open===name){
            closeWindow()
            return
        }
        commit()
        setOpen(name)
        if(name==="date") setDateMounted(true)
    }

    const fromValue=open==="from"&&pending!==null?pending:draft.from
    const toValue=open==="to"&&pending!==null?pending:draft.to
    // "HH:MM" strings compare correctly as text: a Do earlier than Od means the next day.
    const nextDay=toValue<fromValue?text.nextDay:undefined

    // Od never offers a time that has passed. Do earlier than Od means the next day, so it has no limit.
    const start=nextStart()
    const minFrom=draft.date===start.date?start.from:undefined

    const timeWindow=(name,label,min)=>(
        <PickerWindow label={label} onClose={closeWindow}>
            {/* key: the wheel reads its value only on mount, so each field gets a fresh wheel. */}
            <TimeWheel key={name+min} label={label} value={name==="from"?fromValue:toValue} min={min} onChange={setPending}/>
        </PickerWindow>
    )



    return(
        <BottomSheet
            coverNav
            overMap
            handle
            title={text.title}
            onDismiss={open?closeWindow:undefined}
            titleAction={(close)=>(
                <button type="button" onClick={()=>{reset();close()}} className="press min-h-touch rounded-full px-4 text-button-sm text-ink active:bg-surface-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">{text.clear}</button>
            )}
            onClosing={onClosing}
            onClose={onClose}
        >
            {(close)=>(
            <>
            {/* No section headings: every field has its own label (design.md, Filtre).
                The vehicle height field is hidden here; its value stays in useFilters until the team decides. */}
            <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                    <PickerField ref={fieldRefs.date} label={text.date} value={dateText(draft.date)} open={open==="date"} onClick={()=>toggle("date")}>
                        {dateMounted&&(
                            <PickerWindow label={text.date} onClose={closeWindow} closing={open!=="date"} onExited={()=>setDateMounted(false)}>
                                <DatePicker bare value={draft.date} today={localDate(APP_NOW)} onChange={(date)=>{
                                    setDate(date)
                                    clearTimeout(closeTimer.current)
                                    closeTimer.current=setTimeout(closeWindow,PICK_CLOSE_MS)
                                }}/>
                            </PickerWindow>
                        )}
                    </PickerField>
                    <div className="grid grid-cols-2 gap-3">
                        <PickerField ref={fieldRefs.from} label={text.from} value={fromValue} open={open==="from"} onClick={()=>toggle("from")}>
                            {open==="from"&&timeWindow("from",text.from,minFrom)}
                        </PickerField>
                        <PickerField ref={fieldRefs.to} label={text.to} value={toValue} note={nextDay} open={open==="to"} onClick={()=>toggle("to")}>
                            {open==="to"&&timeWindow("to",text.to)}
                        </PickerField>
                    </div>
                </div>
                <Input label={text.price} placeholder={text.noLimit} suffix={text.currency} inputMode="decimal" value={draft.priceMax} onChange={(value)=>update("priceMax",value)}/>
                <SegmentedControl label={text.type} options={typeOptions} value={draft.type} onChange={(value)=>update("type",value)}/>
            </div>
            {/* The last element of the body: it scrolls with the fields and is not pinned. */}
            <div className="mt-4 flex flex-col gap-2">
                <Button onClick={()=>{apply();close()}}>{strings.map.applyFilters}</Button>
            </div>
            </>
            )}
        </BottomSheet>
    )
}

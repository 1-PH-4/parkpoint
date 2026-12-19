import { useRef, useState } from "react";

import { MOCK_NOW } from "../../api/mock/now";
import BottomSheet from "../../components/BottomSheet";
import Button from "../../components/Button";
import DatePicker from "../../components/DatePicker";
import Input from "../../components/Input";
import PickerWindow from "../../components/PickerWindow";
import SegmentedControl from "../../components/SegmentedControl";
import TimeWheel from "../../components/TimeWheel";
import { dayDiff, formatDay, localDate } from "../../lib/formatDate";
import { strings } from "../../lib/strings";

const typeOptions=[
    {value:"outdoor",label:strings.filters.outdoor},
    {value:"covered",label:strings.filters.covered},
]

// A button that looks like a field; while its picker window is open it takes the selected edge.
// The window (children) sits inside the same "relative" wrapper, so it is as wide as the field. `ref` is a normal prop in React 19.
function PickerField({label,value,note,open,onClick,ref,children}){
    return(
        <div className="flex min-w-0 flex-col gap-2">
            <span className="text-label">{label}</span>
            <div className="relative">
                <button
                    ref={ref}
                    type="button"
                    onClick={onClick}
                    aria-label={label+": "+value+(note?" "+note:"")}
                    aria-haspopup="dialog"
                    aria-expanded={open}
                    className={"flex h-12 w-full items-center rounded-md bg-surface text-body shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink "+(open?"border-2 border-border-selected px-3.75":"border border-border-control px-4")}
                >
                    {value}
                    {note&&<span className="ml-auto text-body-sm text-ink-muted">{note}</span>}
                </button>
                {children}
            </div>
        </div>
    )
}

// "Dnes", "Zajtra", otherwise "pia 27. 11."
function dateText(date){
    const iso=date+"T12:00:00Z"
    const diff=dayDiff(iso,MOCK_NOW)
    if(diff===0) return strings.filters.today
    if(diff===1) return strings.filters.tomorrow
    return formatDay(iso,MOCK_NOW)
}

export default function FilterSheet({filters,onClosing,onClose}){
    const {draft,update,apply,reset,setDate,setFrom,setTo}=filters
    const text=strings.filters
    // Which picker window is open: null, "date", "from" or "to". Only one at a time.
    const [open,setOpen]=useState(null)
    // The time the wheel shows while it turns. It reaches the draft when the window closes, so the time rules run once, not on every turn.
    const [pending,setPending]=useState(null)
    const fieldRefs={date:useRef(null),from:useRef(null),to:useRef(null)}

    const commit=()=>{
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
    }

    const fromValue=open==="from"&&pending!==null?pending:draft.from
    const toValue=open==="to"&&pending!==null?pending:draft.to
    // "HH:MM" strings compare correctly as text: a Do earlier than Od means the next day.
    const nextDay=toValue<fromValue?text.nextDay:undefined

    const timeWindow=(name,label)=>(
        <PickerWindow label={label} onClose={closeWindow}>
            {/* key: the wheel reads its value only on mount, so each field gets a fresh wheel. */}
            <TimeWheel key={name} label={label} value={draft[name]} onChange={setPending}/>
        </PickerWindow>
    )



    return(
        <BottomSheet
            handle
            title={text.title}
            onDismiss={open?closeWindow:undefined}
            titleAction={(close)=>(
                <button type="button" onClick={()=>{reset();close()}} className="min-h-touch rounded-full px-4 text-button-sm text-ink active:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">{text.clear}</button>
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
                        {open==="date"&&(
                            <PickerWindow label={text.date} onClose={closeWindow}>
                                <DatePicker bare value={draft.date} today={localDate(MOCK_NOW)} onChange={(date)=>{setDate(date);closeWindow()}}/>
                            </PickerWindow>
                        )}
                    </PickerField>
                    <div className="grid grid-cols-2 gap-3">
                        <PickerField ref={fieldRefs.from} label={text.from} value={fromValue} open={open==="from"} onClick={()=>toggle("from")}>
                            {open==="from"&&timeWindow("from",text.from)}
                        </PickerField>
                        <PickerField ref={fieldRefs.to} label={text.to} value={toValue} note={nextDay} open={open==="to"} onClick={()=>toggle("to")}>
                            {open==="to"&&timeWindow("to",text.to)}
                        </PickerField>
                    </div>
                </div>
                <Input label={text.price} suffix={text.currency} inputMode="decimal" value={draft.priceMax} onChange={(value)=>update("priceMax",value)}/>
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

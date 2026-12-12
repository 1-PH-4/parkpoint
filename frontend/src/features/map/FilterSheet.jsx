import { useRef, useState } from "react";

import { MOCK_NOW } from "../../api/mock/now";
import BottomSheet from "../../components/BottomSheet";
import Button from "../../components/Button";
import DatePicker from "../../components/DatePicker";
import Input from "../../components/Input";
import SegmentedControl from "../../components/SegmentedControl";
import TimeWheel from "../../components/TimeWheel";
import { dayDiff, formatDay, localDate } from "../../lib/formatDate";
import { strings } from "../../lib/strings";

const typeOptions=[
    {value:"outdoor",label:strings.filters.outdoor},
    {value:"covered",label:strings.filters.covered},
]

// A button that looks like a field and opens a picker. `ref` is a normal prop in React 19.
function PickerField({label,value,onClick,ref}){
    return(
        <div className="flex min-w-0 flex-col gap-2">
            <span className="text-label">{label}</span>
            <button ref={ref} type="button" onClick={onClick} aria-label={label+": "+value} className="flex h-12 items-center rounded-md border border-border-control bg-surface px-4 text-body shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
                {value}
            </button>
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

export default function FilterSheet({filters,onClose}){
    const {draft,update,apply,reset,setDate,setFrom,setTo}=filters
    const text=strings.filters
    // Which part of the SAME sheet is shown: the fields ("filter") or one picker ("date", "from", "to").
    const [view,setView]=useState("filter")
    // The value being chosen in the open picker; it reaches the draft only on "Potvrdiť".
    const [pending,setPending]=useState("")
    const fieldRefs={date:useRef(null),from:useRef(null),to:useRef(null)}

    const openPicker=(name)=>{
        setPending(name==="date"?draft.date:draft[name])
        setView(name)
    }

    // Back to the fields without saving; focus returns to the field that opened the picker.
    const back=()=>{
        const name=view
        setView("filter")
        requestAnimationFrame(()=>fieldRefs[name].current?.focus())
    }

    const confirm=()=>{
        if(view==="date") setDate(pending)
        if(view==="from") setFrom(pending)
        if(view==="to") setTo(pending)
        back()
    }

    if(view!=="filter"){
        return(
            <BottomSheet handle centerTitle title={view==="date"?text.pickDate:text.pickTime} onDismiss={back} onClose={onClose}>
                <div className="flex flex-col gap-4">
                    {view==="date"
                        ?<DatePicker value={pending} today={localDate(MOCK_NOW)} onChange={setPending}/>
                        :<TimeWheel label={view==="from"?text.from:text.to} value={pending} onChange={setPending}/>}
                    <Button onClick={confirm}>{text.confirm}</Button>
                </div>
            </BottomSheet>
        )
    }

    return(
        <BottomSheet handle centerTitle title={text.title} onClose={onClose}>
            {(close)=>(
            <>
            {/* No section headings: every field has its own label (design.md, Filtre).
                The vehicle height field is hidden here; its value stays in useFilters until the team decides. */}
            <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                    <PickerField ref={fieldRefs.date} label={text.date} value={dateText(draft.date)} onClick={()=>openPicker("date")}/>
                    <div className="grid grid-cols-2 gap-3">
                        <PickerField ref={fieldRefs.from} label={text.from} value={draft.from} onClick={()=>openPicker("from")}/>
                        <PickerField ref={fieldRefs.to} label={text.to} value={draft.to} onClick={()=>openPicker("to")}/>
                    </div>
                </div>
                <Input label={text.price} suffix={text.currency} inputMode="decimal" value={draft.priceMax} onChange={(value)=>update("priceMax",value)}/>
                <SegmentedControl label={text.type} options={typeOptions} value={draft.type} onChange={(value)=>update("type",value)}/>
            </div>
            {/* The last element of the body: it scrolls with the fields and is not pinned. */}
            <div className="mt-4 flex flex-col gap-2">
                <Button onClick={()=>{apply();close()}}>{strings.map.applyFilters}</Button>
                <Button variant="text" onClick={()=>{reset();close()}}>{text.clear}</Button>
            </div>
            </>
            )}
        </BottomSheet>
    )
}

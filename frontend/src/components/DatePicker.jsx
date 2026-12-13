import { useEffect, useRef, useState } from "react";
import { ChevronLeftRegular, ChevronRightRegular } from "@fluentui/react-icons";

import { strings } from "../lib/strings";

const pad=(n)=>String(n).padStart(2,"0")

const arrow="flex size-touch items-center justify-center rounded-full active:bg-surface-muted disabled:text-ink-subtle disabled:active:bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"

// A month calendar, Monday first. Knows nothing about filters: days before `today` are disabled.
// `value` and `today` are "2026-11-26" strings (never the real clock); `onChange` gets the same format.
// `bare` drops the card (border, padding, shadow) for use inside a PickerWindow, which is the card.
export default function DatePicker({value,today,bare=false,onChange}){
    const [shown,setShown]=useState({year:+value.slice(0,4),month:+value.slice(5,7)-1}) // month 0 to 11
    const selectedRef=useRef(null)
    const {year,month}=shown

    // The picker has just opened: put the keyboard on the chosen day.
    useEffect(()=>{
        selectedRef.current?.focus({preventScroll:true})
    },[])

    const blanks=(new Date(Date.UTC(year,month,1)).getUTCDay()+6)%7 // Monday = 0
    const daysInMonth=new Date(Date.UTC(year,month+1,0)).getUTCDate()
    const isCurrentMonth=year===+today.slice(0,4)&&month===+today.slice(5,7)-1

    const move=(step)=>setShown(({year,month})=>{
        const next=new Date(Date.UTC(year,month+step,1))
        return{year:next.getUTCFullYear(),month:next.getUTCMonth()}
    })

    return(
        <div className={bare?"":"rounded-lg border border-border p-4 shadow-card"}>
            <div className={(bare?"":"-mx-2 -mt-2 ")+"mb-1 flex items-center"}>
                <button type="button" aria-label={strings.filters.prevMonth} disabled={isCurrentMonth} onClick={()=>move(-1)} className={arrow}>
                    <ChevronLeftRegular fontSize={20} aria-hidden="true"/>
                </button>
                <span aria-live="polite" className="flex-1 text-center text-heading">{strings.dates.months[month]+" "+year}</span>
                <button type="button" aria-label={strings.filters.nextMonth} onClick={()=>move(1)} className={arrow}>
                    <ChevronRightRegular fontSize={20} aria-hidden="true"/>
                </button>
            </div>
            <div className="grid grid-cols-7 gap-y-0.5 text-center">
                {strings.dates.calendarDays.map((day)=>(
                    <span key={day} className="text-caption text-ink-muted">{day}</span>
                ))}
                {Array.from({length:blanks},(_,i)=><span key={"blank"+i}/>)}
                {Array.from({length:daysInMonth},(_,i)=>{
                    const day=i+1
                    const date=year+"-"+pad(month+1)+"-"+pad(day)
                    const selected=date===value
                    return(
                        <button
                            key={date}
                            ref={selected?selectedRef:null}
                            type="button"
                            disabled={date<today}
                            aria-pressed={selected}
                            aria-label={day+". "+(month+1)+". "+year}
                            onClick={()=>onChange(date)}
                            className="tnum flex h-12 items-center justify-center text-segment disabled:text-ink-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                        >
                            <span className={"flex size-11 items-center justify-center rounded-full "+(selected?"bg-accent text-on-accent":"")}>{day}</span>
                        </button>
                    )
                })}
            </div>
        </div>
    )
}

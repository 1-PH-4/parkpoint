import { useEffect, useRef, useState } from "react";
import { ChevronLeftRegular, ChevronRightRegular } from "@fluentui/react-icons";

import { strings } from "../lib/strings";

const pad=(n)=>String(n).padStart(2,"0")

const arrow="press flex size-touch items-center justify-center rounded-full active:bg-surface-active disabled:text-ink-subtle disabled:active:bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"

// A month calendar, Monday first. Knows nothing about filters: days before `today` are disabled.
// `value` and `today` are "2026-11-26" strings (never the real clock); `onChange` gets the same format.
// `bare` drops the card (border, padding, shadow) for use inside a PickerWindow or a card of the screen.
// The selected day is a black rounded square and today a grey one, in dark a ring (black when today is also selected).
// `dayState` (optional, a function date => "free" | "busy" | "past") is for the booking form: any day that is not free
// is disabled with an aria-label that says why: a busy day is grey and crossed out, a past one only light grey. Without it, only days before `today` are disabled.
// `marked` (optional, a function date => true | false) is for the owner's calendar: a marked day gets a dot, a day without one is
// a little greyer and no day is disabled (the owner may look at any date). Do not pass both `dayState` and `marked`.
// `reserved` (optional, a function date => true | false): a day with a confirmed reservation gets an orange dot, with or
// without `marked`.
// `struck` (optional, for the owner's timeline, a function date => true | false): a closed day is grey and crossed out, but can still be chosen.
// `monthRange` (optional): the arrows stop that many months before and after the month of `today`.
export default function DatePicker({value,today,bare=false,dayState,marked,reserved,struck,monthRange,onChange}){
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

    const monthOffset=(year-+today.slice(0,4))*12+month-(+today.slice(5,7)-1)

    const move=(step)=>setShown(({year,month})=>{
        const next=new Date(Date.UTC(year,month+step,1))
        return{year:next.getUTCFullYear(),month:next.getUTCMonth()}
    })

    return(
        <div className={bare?"":"rounded-lg border border-border p-4 shadow-card"}>
            <div className={(bare?"":"-mx-2 -mt-2 ")+"mb-1 flex items-center"}>
                <button type="button" aria-label={strings.filters.prevMonth} disabled={monthRange===undefined?isCurrentMonth&&!marked:monthOffset<=-monthRange} onClick={()=>move(-1)} className={arrow}>
                    <ChevronLeftRegular fontSize={20} aria-hidden="true"/>
                </button>
                <span aria-live="polite" className="flex-1 text-center text-heading">{strings.dates.months[month]+" "+year}</span>
                <button type="button" aria-label={strings.filters.nextMonth} disabled={monthOffset>=monthRange} onClick={()=>move(1)} className={arrow}>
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
                    const state=dayState?dayState(date):null
                    const dot=!!(marked||reserved)
                    const closed=struck?struck(date):false
                    const hasMark=marked?marked(date):false
                    const isReserved=reserved?reserved(date):false
                    const isToday=date===today
                    const hasDot=hasMark||isReserved
                    const label=day+". "+(month+1)+". "+year+(state==="past"?", "+strings.booking.pastDay:state==="busy"?", "+strings.booking.busyDay:"")
                        +(isToday?", "+strings.owner.calendarScreen.today:"")+(isReserved?", "+strings.owner.calendarScreen.reserved:"")+(closed?", "+strings.booking.unavailable:"")
                    return(
                        <button
                            key={date}
                            ref={selected?selectedRef:null}
                            type="button"
                            disabled={dayState?state!=="free":marked||struck?false:date<today}
                            aria-pressed={selected}
                            aria-label={label}
                            onClick={()=>onChange(date)}
                            className={"press tnum flex h-12 items-center justify-center text-segment "+(state==="busy"?"disabled:text-border-strong":"disabled:text-ink-subtle")+(marked&&!hasMark?" text-ink-muted":"")+" focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"}
                        >
                            <span className={"flex size-11 items-center justify-center rounded-day "+(dot?"flex-col gap-0.5 ":"")+(state==="busy"||closed?"line-through ":"")+(closed&&!selected?"text-border-strong ":"")+(selected?"bg-ink-fill text-on-ink":isToday?"bg-today-fill shadow-today":"")}>
                                {day}
                                {dot&&<span aria-hidden="true" className={"size-1.5 rounded-full "+(!hasDot?"":selected&&marked?"bg-on-ink":isReserved?"bg-accent":"bg-ink")}/>}
                            </span>
                        </button>
                    )
                })}
            </div>
        </div>
    )
}

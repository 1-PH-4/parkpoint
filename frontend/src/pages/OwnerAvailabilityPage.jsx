import { CalendarRegular, ChevronRightRegular } from "@fluentui/react-icons";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { clearWeeklyDraft, getWeeklyDraft, hasReservationOnWeekday, previewWeeklySchedule, replaceWeeklySchedule, setWeeklyDraft, WEEK_KEYS } from "../api/ownerAvailability";
import ConfirmSheet from "../components/ConfirmSheet";
import Switch from "../components/Switch";
import EditShell from "../features/owner/EditShell";
import WindowSheet from "../features/owner/WindowSheet";
import useBack from "../hooks/useBack";
import useOwnerAvailability from "../hooks/useOwnerAvailability";
import useOwnerSpot from "../hooks/useOwnerSpot";
import { strings } from "../lib/strings";

const t=strings.owner.availabilityScreen
const days=strings.dates.dayNames // Monday first, the same order as WEEK_KEYS

const DEFAULT_WINDOW={from:"09:00",to:"17:00"}

// The weekly schedule is a draft: the switches and the window sheet change this copy, and "Uložiť rozvrh" sends it to the store
// as a list of {day,from,to}, then closes the screen. The draft has a window or null per weekday, like the store.
// Switching a day off deletes its window. Switching it on gives it a default window at once and opens the window sheet to change it.
// A window that ends earlier than it starts (17:00 – 02:00) continues into the next day.
// The question comes right after the tap that causes it, not at "Uložiť rozvrh": removing a window that has a confirmed reservation
// (the booking stays), or a window that would overwrite one-off windows. "Zrušiť" (or any other way of closing) undoes that one tap.
// The rows have one fixed height, so switching a day on or off does not move the rest of the screen.
const windowsOf=(week)=>WEEK_KEYS.filter((key)=>week[key]).map((key)=>({day:key,...week[key]}))
const shortDate=(date)=>Number(date.slice(8))+". "+Number(date.slice(5,7))+"."

function ScheduleForm({spot}){
    const goBack=useBack("/owner/spots/"+spot.id+"/edit")
    const saved=useOwnerAvailability(spot.id)
    // Back from "Kalendár a výnimky" the draft is still there (the link puts it in the store, and the calendar shows it);
    // any other way in starts from the saved schedule, and the store draft is dropped as soon as the screen is open.
    const [week,setWeek]=useState(()=>getWeeklyDraft(spot.id)??saved.weekly_windows)
    useEffect(()=>clearWeeklyDraft(spot.id),[spot.id])
    const [editing,setEditing]=useState(null) // a key of WEEK_KEYS, or null
    const [ask,setAsk]=useState(null) // the open question: {title, lines, yes, answer(true|false)}

    const question=(content)=>new Promise((answer)=>setAsk({...content,answer}))
    const answer=(yes)=>{
        ask.answer(yes)
        setAsk(null)
    }

    // Set the window of one weekday (null = remove it). Asks first when that has a consequence; false = the owner said no, nothing changed.
    const change=async(key,window)=>{
        let content=null
        if(!window&&saved.weekly_windows[key]&&hasReservationOnWeekday(spot.id,key)){
            content={title:t.confirmRemoveTitle,lines:[t.confirmRemoveText],yes:t.confirmRemoveYes}
        }
        if(window){
            const known=previewWeeklySchedule(spot.id,windowsOf(week)).overwritten.map((w)=>w.date)
            const added=previewWeeklySchedule(spot.id,windowsOf({...week,[key]:window})).overwritten.filter((w)=>!known.includes(w.date))
            if(added.length) content={title:t.confirmReplaceTitle,lines:[t.confirmReplaceText.replace("{dates}",added.map((w)=>shortDate(w.date)).join(", "))],yes:t.confirmReplaceYes}
        }
        if(content&&!(await question(content))) return false
        setWeek((current)=>({...current,[key]:window}))
        return true
    }
    const switchDay=async(key,on)=>{
        if(!on) return change(key,null)
        if(await change(key,DEFAULT_WINDOW)) setEditing(key)
    }

    return(
        <EditShell
            title={t.title}
            owner
            onBack={goBack}
            saveLabel={t.save}
            draftKey={JSON.stringify(week)}
            onSave={()=>replaceWeeklySchedule(spot.id,windowsOf(week))}
            sheet={(
                <>
                    {editing&&(
                        <WindowSheet
                            title={strings.owner.windowSheet.regularTitle}
                            subtitle={strings.owner.windowSheet.every[WEEK_KEYS.indexOf(editing)]}
                            from={week[editing].from}
                            to={week[editing].to}
                            saveLabel={strings.owner.windowSheet.saveRegular}
                            onSave={(time)=>change(editing,time)}
                            onClose={()=>setEditing(null)}
                        />
                    )}
                    {ask&&(
                        <ConfirmSheet title={ask.title} cancelLabel={t.confirmCancel} confirmLabel={ask.yes} onAnswer={answer}>
                            {ask.lines.map((line)=><p key={line}>{line}</p>)}
                        </ConfirmSheet>
                    )}
                </>
            )}
        >
            <div className="flex flex-col gap-6 p-4">
                <p className="text-body-sm text-ink-muted">{t.intro}</p>
                <div className="overflow-hidden rounded-lg border border-border bg-surface shadow-card">
                    {WEEK_KEYS.map((key,index)=>{
                        const window=week[key]
                        return(
                            <div key={key} className="flex h-16 items-center gap-3 border-b border-border px-4 last:border-b-0">
                                <span className="w-22 flex-none text-body-strong font-bold">{days[index]}</span>
                                <div className="flex min-w-0 flex-1 items-center">
                                    {window?(
                                        <button
                                            type="button"
                                            onClick={()=>setEditing(key)}
                                            aria-label={strings.owner.windowSheet.every[index]+": "+window.from+" – "+window.to}
                                            className="tnum h-10 flex-none rounded-full border border-border-control bg-surface px-4 text-body-sm font-semibold whitespace-nowrap shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                                        >
                                            {window.from}&nbsp;–&nbsp;{window.to}
                                        </button>
                                    ):<span className="text-body-sm text-ink-muted">{t.unavailable}</span>}
                                </div>
                                <Switch checked={!!window} onChange={(on)=>switchDay(key,on)} label={t.toggle+": "+days[index]}/>
                            </div>
                        )
                    })}
                </div>
                <Link to={"/owner/spots/"+spot.id+"/availability/calendar"} onClick={()=>setWeeklyDraft(spot.id,week)} className="flex min-h-16 items-center gap-3 rounded-lg border border-border bg-surface px-4 py-2.5 shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
                    <CalendarRegular fontSize={24} aria-hidden="true" className="flex-none text-ink-muted"/>
                    <span className="flex min-w-0 flex-1 flex-col">
                        <span className="text-body">{t.calendar}</span>
                        <span className="text-body-sm text-ink-muted">{t.calendarHint}</span>
                    </span>
                    <ChevronRightRegular fontSize={20} aria-hidden="true" className="flex-none text-ink-muted"/>
                </Link>
                <p className="text-caption text-ink-muted">{t.note}</p>
            </div>
        </EditShell>
    )
}

// Dostupnosť, the weekly schedule (5d) with the window sheet (13a) and the time wheel (12c).
export default function OwnerAvailabilityPage(){
    const {id}=useParams()
    const spot=useOwnerSpot(id)
    const goBack=useBack("/owner/spots")
    if(!spot) return <EditShell title={t.title} owner onBack={goBack} missing/>
    return <ScheduleForm key={spot.id} spot={spot}/>
}

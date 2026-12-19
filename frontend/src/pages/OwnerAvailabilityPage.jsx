import { CalendarRegular, ChevronRightRegular } from "@fluentui/react-icons";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";

import { saveSchedule, WEEK_KEYS } from "../api/ownerSchedule";
import Switch from "../components/Switch";
import EditShell from "../features/owner/EditShell";
import WindowSheet from "../features/owner/WindowSheet";
import useBack from "../hooks/useBack";
import useOwnerSchedule from "../hooks/useOwnerSchedule";
import useOwnerSpot from "../hooks/useOwnerSpot";
import { strings } from "../lib/strings";

const t=strings.owner.availabilityScreen
const days=strings.dates.dayNames // Monday first, the same order as WEEK_KEYS

// The weekly schedule is a draft: the switches and the window sheet change this copy, and "Uložiť rozvrh" writes it into the store.
// A day has one window. A window that ends earlier than it starts (17:00 – 02:00) continues into the next day and is shown as it is.
function ScheduleForm({spot}){
    const goBack=useBack("/owner/spots/"+spot.id+"/edit")
    const saved=useOwnerSchedule(spot.id)
    const [week,setWeek]=useState(saved)
    const [editing,setEditing]=useState(null) // a key of WEEK_KEYS, or null

    const setDay=(key,patch)=>setWeek((current)=>({...current,[key]:{...current[key],...patch}}))

    return(
        <EditShell
            title={t.title}
            owner
            onBack={goBack}
            saveLabel={t.save}
            draftKey={JSON.stringify(week)}
            onSave={()=>saveSchedule(spot.id,week)}
            sheet={editing&&(
                <WindowSheet
                    title={strings.owner.windowSheet.regularTitle}
                    subtitle={strings.owner.windowSheet.every[WEEK_KEYS.indexOf(editing)]}
                    from={week[editing].from}
                    to={week[editing].to}
                    saveLabel={strings.owner.windowSheet.saveRegular}
                    onSave={(time)=>setDay(editing,time)}
                    onClose={()=>setEditing(null)}
                />
            )}
        >
            <div className="flex flex-col gap-6 p-4">
                <p className="text-body-sm text-ink-muted">{t.intro}</p>
                <div className="overflow-hidden rounded-lg border border-border bg-surface shadow-card">
                    {WEEK_KEYS.map((key,index)=>{
                        const day=week[key]
                        return(
                            <div key={key} className="flex min-h-11 items-center gap-3 border-b border-border px-4 py-3 last:border-b-0">
                                <span className="w-22 flex-none text-body-strong font-bold">{days[index]}</span>
                                <div className="flex min-w-0 flex-1 items-center">
                                    {day.enabled?(
                                        <button
                                            type="button"
                                            onClick={()=>setEditing(key)}
                                            aria-label={strings.owner.windowSheet.every[index]+": "+day.from+" – "+day.to}
                                            className="tnum h-11 flex-none rounded-full border border-border-control bg-surface px-4 text-body-sm font-semibold whitespace-nowrap shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                                        >
                                            {day.from}&nbsp;–&nbsp;{day.to}
                                        </button>
                                    ):<span className="text-body-sm text-ink-muted">{t.unavailable}</span>}
                                </div>
                                <Switch checked={day.enabled} onChange={(enabled)=>setDay(key,{enabled})} label={t.toggle+": "+days[index]}/>
                            </div>
                        )
                    })}
                </div>
                <Link to={"/owner/spots/"+spot.id+"/availability/calendar"} className="flex min-h-16 items-center gap-3 rounded-lg border border-border bg-surface px-4 py-2.5 shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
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
    return <ScheduleForm spot={spot}/>
}

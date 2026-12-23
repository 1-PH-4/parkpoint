import { CalendarRegular, ChevronRightRegular } from "@fluentui/react-icons";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { clearWeeklyDraft, getWeeklyDraft, hasReservationOnWeekday, previewWeeklySchedule, replaceWeeklySchedule, setWeeklyDraft } from "../api/ownerAvailability";
import EditShell from "../features/owner/EditShell";
import { windowsOf } from "../features/owner/dayWindows";
import ScheduleEditor from "../features/owner/ScheduleEditor";
import useBack from "../hooks/useBack";
import useOwnerAvailability from "../hooks/useOwnerAvailability";
import useOwnerSpot from "../hooks/useOwnerSpot";
import { strings } from "../lib/strings";

const t=strings.owner.availabilityScreen

const shortDate=(date)=>Number(date.slice(8))+". "+Number(date.slice(5,7))+"."

// The weekly schedule of a saved spot. The question comes right after the tap that causes it, not at "Uložiť rozvrh": removing a window
// that has a confirmed reservation (the booking stays), or a window that would overwrite one-off windows.
function ScheduleForm({spot}){
    const goBack=useBack("/owner/spots/"+spot.id+"/edit")
    const saved=useOwnerAvailability(spot.id)
    // Back from "Kalendár a výnimky" the draft is still there (the link puts it in the store, and the calendar shows it);
    // any other way in starts from the saved schedule, and the store draft is dropped as soon as the screen is open.
    const [initial]=useState(()=>getWeeklyDraft(spot.id)??saved.weekly_windows)
    useEffect(()=>clearWeeklyDraft(spot.id),[spot.id])

    const getQuestion=(key,window,week)=>{
        if(!window&&saved.weekly_windows[key]&&hasReservationOnWeekday(spot.id,key)){
            return {title:t.confirmRemoveTitle,lines:[t.confirmRemoveText],yes:t.confirmRemoveYes}
        }
        if(window){
            const known=previewWeeklySchedule(spot.id,windowsOf(week)).overwritten.map((w)=>w.date)
            const added=previewWeeklySchedule(spot.id,windowsOf({...week,[key]:window})).overwritten.filter((w)=>!known.includes(w.date))
            if(added.length) return {title:t.confirmReplaceTitle,lines:[t.confirmReplaceText.replace("{dates}",added.map((w)=>shortDate(w.date)).join(", "))],yes:t.confirmReplaceYes,no:t.confirmReplaceNo}
        }
        return null
    }

    return(
        <ScheduleEditor
            initial={initial}
            intro={t.intro}
            note={t.note}
            onBack={goBack}
            onSave={(windows)=>replaceWeeklySchedule(spot.id,windows)}
            getQuestion={getQuestion}
            renderLink={(week)=>(
                <Link to={"/owner/spots/"+spot.id+"/availability/calendar"} onClick={()=>setWeeklyDraft(spot.id,week)} className="press flex min-h-16 items-center gap-3 rounded-lg border border-border bg-surface px-4 py-2.5 shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
                    <CalendarRegular fontSize={24} aria-hidden="true" className="flex-none text-ink-muted"/>
                    <span className="flex min-w-0 flex-1 flex-col">
                        <span className="text-body">{t.calendar}</span>
                        <span className="text-body-sm text-ink-muted">{t.calendarHint}</span>
                    </span>
                    <ChevronRightRegular fontSize={20} aria-hidden="true" className="flex-none text-ink-muted"/>
                </Link>
            )}
        />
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

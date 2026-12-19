import { useState } from "react";
import { useParams } from "react-router-dom";

import { addOneOffWindow, blockWindow, removeOneOffWindow, unblockWindow } from "../api/ownerCalendar";
import { MOCK_NOW } from "../api/mock/now";
import DatePicker from "../components/DatePicker";
import DetailHeader from "../components/DetailHeader";
import MessageBlock from "../components/MessageBlock";
import { ErrorState } from "../features/bookings/BookingStates";
import DayItems from "../features/owner/DayItems";
import WindowSheet from "../features/owner/WindowSheet";
import useBack from "../hooks/useBack";
import useOwnerCalendar from "../hooks/useOwnerCalendar";
import useOwnerSpot from "../hooks/useOwnerSpot";
import { localDate } from "../lib/formatDate";
import { strings } from "../lib/strings";

const t=strings.owner.calendarScreen

// "2026-12-10" -> "Štvrtok 10. 12." (and the year for the sheet). Monday-first day names.
function dateParts(date){
    const [year,month,day]=date.split("-").map(Number)
    const weekday=(new Date(Date.UTC(year,month-1,day)).getUTCDay()+6)%7
    return{year,short:strings.dates.dayNames[weekday]+" "+day+". "+month+"."}
}

// Dostupnosť, the calendar (5e): the month, the selected day under it, and the one-off window sheet (13b).
// Every action applies at once (no sticky bar). The store refuses to block a window that holds a confirmed booking; the screen
// does not even offer the action there, and shows the 11i error block if the store refuses anyway.
export default function OwnerCalendarPage(){
    const {id}=useParams()
    const spot=useOwnerSpot(id)
    const goBack=useBack("/owner/spots/"+id+"/availability")
    const {dayItems,hasWindow}=useOwnerCalendar(id)
    const today=localDate(MOCK_NOW)
    const [date,setDate]=useState(today)
    const [adding,setAdding]=useState(false)
    const [error,setError]=useState(null)

    const run=(action)=>{
        try{
            action()
            setError(null)
        }catch(e){
            if(e.code!=="reserved") throw e
            setError(t.reservedRefused)
        }
    }
    const pick=(next)=>{
        setDate(next)
        setError(null)
    }
    const {year,short}=dateParts(date)

    return(
        <div className="relative flex h-full flex-col bg-surface-muted motion-safe:animate-fade-up">
            <DetailHeader title={t.title} onBack={goBack} owner/>
            <div className="min-h-0 flex-1 overflow-y-auto">
                {!spot?<ErrorState message={strings.owner.edit.notFound}/>:(
                    <div className="flex flex-col gap-6 p-4">
                        <div className="rounded-lg bg-surface">
                            <DatePicker value={date} today={today} marked={hasWindow} onChange={pick}/>
                        </div>
                        <section className="flex flex-col gap-3">
                            <h2 className="text-heading">{short}</h2>
                            <DayItems
                                day={dayItems(date)}
                                onBlock={()=>run(()=>blockWindow(id,date))}
                                onActivate={()=>run(()=>unblockWindow(id,date))}
                                onRemove={(item)=>run(()=>removeOneOffWindow(id,item))}
                                onAdd={()=>setAdding(true)}
                            />
                            {error&&<MessageBlock kind="error">{error}</MessageBlock>}
                        </section>
                    </div>
                )}
            </div>
            {adding&&(
                <WindowSheet
                    title={strings.owner.windowSheet.oneOffTitle}
                    subtitle={short+" "+year}
                    from="12:00"
                    to="14:00"
                    saveLabel={strings.owner.windowSheet.addOneOff}
                    onSave={(time)=>run(()=>addOneOffWindow(id,{date,...time}))}
                    onClose={()=>setAdding(false)}
                />
            )}
        </div>
    )
}

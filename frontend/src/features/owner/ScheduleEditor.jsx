import { useState } from "react";

import { WEEK_KEYS } from "../../api/ownerAvailability";
import ConfirmSheet from "../../components/ConfirmSheet";
import Switch from "../../components/Switch";
import { strings } from "../../lib/strings";
import { windowText } from "../../lib/timeWindow";
import { windowsOf } from "./dayWindows";
import EditShell from "./EditShell";
import WindowSheet from "./WindowSheet";

const t=strings.owner.availabilityScreen
const days=strings.dates.dayNames // Monday first, the same order as WEEK_KEYS

const DEFAULT_WINDOW={from:"09:00",to:"17:00"}

// The weekly schedule (5d), used for a saved spot (OwnerAvailabilityPage) and for a spot that does not exist yet (the wizard).
// The schedule is a draft: the switches and the window sheet change this copy, and "Uložiť rozvrh" sends it to `onSave` as a list
// of {day,from,to}, then closes the screen. The draft has a window or null per weekday, like the store.
// Switching a day off deletes its window. Switching it on gives it a default window at once and opens the window sheet to change it.
// A window that ends earlier than it starts (17:00 – 02:00) continues into the next day.
// `getQuestion(key,window,week)` (optional) returns what to ask the owner before a change with a consequence ({title,lines,yes,no}, `no` only when the other button is not "Ponechať"),
// or null: the question comes right after the tap that causes it, the other button (or any other way of closing) undoes that one tap.
// A spot being created has no reservations and no one-off windows, so it passes none. `renderLink(week)` is the optional link
// to the calendar, which a spot that does not exist does not have. `note` is the line under the list about confirmed reservations,
// which a new spot does not have either.
// The rows have one fixed height, so switching a day on or off does not move the rest of the screen.

export default function ScheduleEditor({initial,intro,note,onSave,onBack,getQuestion,renderLink}){
    const [week,setWeek]=useState(initial)
    const [editing,setEditing]=useState(null) // a key of WEEK_KEYS, or null
    const [ask,setAsk]=useState(null) // the open question: {title, lines, yes, no, answer(true|false)}

    const question=(content)=>new Promise((answer)=>setAsk({...content,answer}))
    const answer=(yes)=>{
        ask.answer(yes)
        setAsk(null)
    }

    // Set the window of one weekday (null = remove it). Asks first when that has a consequence; false = the owner said no, nothing changed.
    const change=async(key,window)=>{
        const content=getQuestion?.(key,window,week)??null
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
            onBack={onBack}
            saveLabel={t.save}
            draftKey={JSON.stringify(week)}
            onSave={()=>onSave(windowsOf(week))}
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
                        <ConfirmSheet title={ask.title} cancelLabel={ask.no??t.confirmCancel} confirmLabel={ask.yes} onAnswer={answer}>
                            {ask.lines.map((line)=><p key={line}>{line}</p>)}
                        </ConfirmSheet>
                    )}
                </>
            )}
        >
            <div className="flex flex-col gap-6 p-4">
                <p className="text-body-sm text-ink-muted">{intro}</p>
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
                                            aria-label={strings.owner.windowSheet.every[index]+": "+windowText(window)}
                                            className="press tnum h-10 flex-none rounded-full border border-border-control bg-surface px-4 text-body-sm font-semibold whitespace-nowrap shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                                        >
                                            {windowText(window)}
                                        </button>
                                    ):<span className="text-body-sm text-ink-muted">{t.unavailable}</span>}
                                </div>
                                <Switch checked={!!window} onChange={(on)=>switchDay(key,on)} label={t.toggle+": "+days[index]}/>
                            </div>
                        )
                    })}
                </div>
                {renderLink?.(week)}
                {note&&<p className="text-caption text-ink-muted">{note}</p>}
            </div>
        </EditShell>
    )
}

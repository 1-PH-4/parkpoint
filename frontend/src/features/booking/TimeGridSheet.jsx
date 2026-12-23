import { useState } from "react";

import { toTime } from "../../api/availability";
import BottomSheet from "../../components/BottomSheet";
import Button from "../../components/Button";
import { strings } from "../../lib/strings";

const t=strings.booking

// The start / end picker (mockup 12e, 12f): a bottom sheet with a 3-column grid of the free times only (a taken time is absent,
// not greyed out), one line about what is taken, and "Potvrdiť". `options` are minutes; `busy` are [from,to] minute ranges.
export default function TimeGridSheet({title,subtitle,options,value,busy,onConfirm,onClose}){
    const [draft,setDraft]=useState(value)
    const busyLine=busy.map(([from,to])=>t.busyLine.replace("{from}",toTime(from)).replace("{to}",toTime(to))).join(" ")

    return(
        <BottomSheet handle title={title} onClose={onClose}>
            {(close)=>(
                <div className="flex flex-col gap-4">
                    <p className="-mt-1 text-body-sm text-ink-muted">{subtitle}</p>
                    <div className="grid max-h-72 grid-cols-3 gap-2 overflow-y-auto p-1">
                        {options.map((minutes)=>{
                            const selected=minutes===draft
                            return(
                                <button
                                    key={minutes}
                                    type="button"
                                    aria-pressed={selected}
                                    onClick={()=>setDraft(minutes)}
                                    className={"press tnum flex h-12 items-center justify-center rounded-md bg-surface text-body shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink "+(selected?"border-2 border-border-selected font-bold":"border border-border-control")}
                                >
                                    {toTime(minutes)}
                                </button>
                            )
                        })}
                    </div>
                    {busyLine&&<p className="text-caption text-ink-muted">{busyLine}</p>}
                    <Button onClick={()=>{onConfirm(draft);close()}}>{t.confirm}</Button>
                </div>
            )}
        </BottomSheet>
    )
}

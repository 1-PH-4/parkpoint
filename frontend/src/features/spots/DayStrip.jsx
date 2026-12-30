import { useState } from "react";

import { strings } from "../../lib/strings";

const tile="flex h-14.5 w-11.5 flex-col items-center justify-center rounded-md tnum"

// The width of a tile as drawn: w-11.5, or a seventh of the row when a narrow screen shrinks the seven of them.
const WIDTH="min(var(--spacing) * 11.5, 100% / 7)"

// Cuts the black copy of the row down to the tile of day `index`. `justify-between` puts the seven tiles (row - width)/6 apart.
const clip=(index)=>{
    const step="(100% - "+WIDTH+") / 6"
    return "inset(0 calc("+(6-index)+" * "+step+") 0 calc("+index+" * "+step+") round var(--radius-md))"
}

// What a day shows, the same in both rows.
function DayContent({day}){
    return(
        <>
            <span className="text-search-sub">{strings.dates.calendarDays[day.name]}</span>
            <span className="text-button">{day.number}</span>
        </>
    )
}

// The row of seven day buttons of the spot detail (1d) and of the booking screen (2a). `days` come from lib/formatDate sevenDays, each with
// `available` and `info` (what the screen reader says after the date). An unavailable day is grey and crossed out.
// The selection is one black tile that slides (design.md, Motion): a white-on-black copy of the row lies over the buttons,
// clipped to one tile, so the text is white exactly where the black is.
export default function DayStrip({days,selected,onSelect,label}){
    const index=days.findIndex((day)=>day.date===selected&&day.available)
    const shown=index>=0
    // Where the tile is and how it got there. A hidden tile stays where it was; one that comes back does not slide.
    const [mark,setMark]=useState({index,at:Math.max(index,0),slide:false})
    // Setting state while rendering (guarded) is React's way to react to a prop change, as in SlideSwitch.
    if(mark.index!==index) setMark({index,at:shown?index:mark.at,slide:shown&&mark.index>=0})

    return(
        <div role="group" aria-label={label} className="relative -mx-1">
            <div className="flex justify-between">
                {days.map((day)=>{
                    const look=!day.available?"text-border-strong line-through":"text-ink"+(day.date===selected?"":" active:bg-surface-active")
                    return(
                        <button
                            key={day.date}
                            type="button"
                            disabled={!day.available}
                            aria-pressed={day.date===selected}
                            aria-label={strings.dates.dayNames[day.name]+" "+day.number+". "+day.month+"."+(day.info?", "+day.info:"")}
                            onClick={()=>onSelect(day.date)}
                            className={"group press relative outline-none "+tile+" "+look}
                        >
                            <DayContent day={day}/>
                            {/* The focus ring is its own layer, so that the black tile never covers it. */}
                            <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 rounded-md group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-ink"/>
                        </button>
                    )
                })}
            </div>
            <div
                aria-hidden="true"
                // Inline: the clip depends on the selected day.
                style={{clipPath:clip(mark.at)}}
                className={"pointer-events-none absolute inset-0 flex justify-between bg-ink-fill text-on-ink motion-safe:ease-out "
                    +(mark.slide&&shown?"motion-safe:transition-[clip-path] motion-safe:duration-150 ":"motion-safe:transition-opacity motion-safe:duration-100 ")
                    +(shown?"opacity-100":"opacity-0")}
            >
                {days.map((day)=>(
                    <span key={day.date} className={tile+(day.available?"":" line-through")}>
                        <DayContent day={day}/>
                    </span>
                ))}
            </div>
        </div>
    )
}

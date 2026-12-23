import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { strings } from "../lib/strings";

const ROW=44 // px, the height of one row
// Classes per number of visible rows (the chosen one is in the middle): column height, empty space above and below, band position.
const SIZES={3:{column:"h-33 py-11",band:"top-11"},5:{column:"h-55 py-22",band:"top-22"}}
const HOURS=Array.from({length:24},(_,i)=>String(i).padStart(2,"0"))
const MINUTES=["00","30"]
// An endless column repeats its list so the wheel never ends: it starts in the middle copy and jumps back there after a scroll.
// A column that is not endless (the minutes) lists each value once; the padding of the column gives the empty rows, and scrolling stops at both ends.
const ROWS_WANTED=120

// One scrolling column. After the first render the scroll position is the truth; `onChange` reports the value in the middle.
function Column({label,values,value,onChange,focusRef,size,endless=false}){
    const ref=useRef(null)
    const timer=useRef(null)
    const copies=endless?Math.max(3,Math.round(ROWS_WANTED/values.length)|1):1 // an odd number, so there is a middle copy
    const middle=Math.floor(copies/2)*values.length
    const items=Array.from({length:copies},()=>values).flat()
    // The row in the middle (an index, because the same value appears in every copy).
    const [selected,setSelected]=useState(middle+values.indexOf(value))
    const current=items[selected]

    // Put the starting value in the middle copy before the first paint.
    useLayoutEffect(()=>{
        ref.current.scrollTop=(middle+values.indexOf(value))*ROW
    // eslint-disable-next-line react-hooks/exhaustive-deps
    },[])

    useEffect(()=>()=>clearTimeout(timer.current),[])

    const reduceMotion=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const scrollToIndex=(index)=>ref.current.scrollTo({top:Math.min(items.length-1,Math.max(0,index))*ROW,behavior:reduceMotion()?"auto":"smooth"})
    const currentIndex=()=>Math.round(ref.current.scrollTop/ROW)

    const handleScroll=()=>{
        const index=currentIndex()
        const next=items[index]
        if(next&&index!==selected){
            setSelected(index)
            if(next!==current) onChange(next)
        }
        if(!endless) return
        // When scrolling has stopped near the edge of the list, jump to the same value in the middle copy (no visible change).
        clearTimeout(timer.current)
        timer.current=setTimeout(()=>{
            const i=currentIndex()
            if(i<values.length||i>=items.length-values.length){
                ref.current.scrollTop=(middle+i%values.length)*ROW
                setSelected(middle+i%values.length)
            }
        },120)
    }

    const handleKeyDown=(event)=>{
        if(event.key!=="ArrowUp"&&event.key!=="ArrowDown") return
        event.preventDefault()
        scrollToIndex(currentIndex()+(event.key==="ArrowDown"?1:-1))
    }

    return(
        <div
            ref={(node)=>{ref.current=node;if(focusRef) focusRef.current=node}}
            role="spinbutton"
            tabIndex={0}
            aria-label={label}
            aria-valuenow={+current}
            aria-valuemin={0}
            aria-valuemax={+values.at(-1)}
            aria-valuetext={current}
            onScroll={handleScroll}
            onKeyDown={handleKeyDown}
            className={"tnum relative w-16 snap-y snap-mandatory overflow-y-scroll overscroll-contain scrollbar-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink "+size}
        >
            {items.map((item,index)=>(
                // Pointer only: keyboard and screen readers use the column itself (arrow keys).
                <div
                    key={index}
                    aria-hidden="true"
                    onClick={()=>scrollToIndex(index)}
                    className={"flex h-11 cursor-pointer snap-center items-center justify-center "+(index===selected?"text-title text-ink":"text-wheel text-border-strong")}
                >
                    {item}
                </div>
            ))}
        </div>
    )
}

// Two scrolling columns, hours and minutes (00 / 30), like an alarm clock. Knows nothing about filters.
// `value` is "09:30" (read on mount only); `onChange` gets "HH:MM". `label` names the group for screen readers ("Od" or "Do").
export default function TimeWheel({label,value,onChange,rows=5}){
    const hoursRef=useRef(null)
    const [hours,minutes]=value.split(":")

    // The picker has just opened: put the keyboard on the hours.
    useEffect(()=>{
        hoursRef.current?.focus({preventScroll:true})
    },[])

    return(
        <div role="group" aria-label={label} className="relative flex justify-center gap-2">
            {/* The band is absolute, so it would paint over the columns: they are "relative" and come later, which puts them above it. */}
            <div aria-hidden="true" className={"pointer-events-none absolute inset-x-0 h-11 rounded-sm bg-surface-muted "+SIZES[rows].band}/>
            <Column label={strings.filters.hours} values={HOURS} value={hours} size={SIZES[rows].column} focusRef={hoursRef} endless onChange={(next)=>onChange(next+":"+minutes)}/>
            <span aria-hidden="true" className="relative self-center text-title">:</span>
            <Column label={strings.filters.minutes} size={SIZES[rows].column} values={MINUTES} value={minutes} onChange={(next)=>onChange(hours+":"+next)}/>
        </div>
    )
}

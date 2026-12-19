import { useEffect, useLayoutEffect, useRef, useState } from "react";

// The small window that enters a date or a time (design.md, Picker window).
// Put it inside a "relative" wrapper that holds the field and nothing else: the window is as wide as that wrapper and sits 6px under it
// (above it when there is no room below, measured against the closest dialog).
// It closes on a tap outside the wrapper and on Escape. Escape must not reach the sheet under it, so it is stopped here.
// `onClose` is called for both; the parent decides what happens next (commit a value, return focus to the field).
export default function PickerWindow({label,onClose,children}){
    const ref=useRef(null)
    const [above,setAbove]=useState(false)

    // Runs once, before the first paint: the window is first placed below the field, so it can be measured there.
    useLayoutEffect(()=>{
        const box=ref.current.getBoundingClientRect()
        const field=ref.current.parentElement.getBoundingClientRect()
        // Outside a sheet the screen itself is the limit.
        const dialog=ref.current.parentElement.closest("[role='dialog']")?.getBoundingClientRect()??{top:0,bottom:window.innerHeight}
        setAbove(box.bottom>dialog.bottom&&field.top-dialog.top>box.height+6)
    },[])

    // A tap on the field itself is left to the field (it toggles the window); only taps outside the wrapper close it here.
    useEffect(()=>{
        const handle=(event)=>{
            if(!ref.current.parentElement.contains(event.target)) onClose()
        }
        document.addEventListener("pointerdown",handle)
        return()=>document.removeEventListener("pointerdown",handle)
    },[onClose])

    const handleKeyDown=(event)=>{
        if(event.key!=="Escape") return
        event.stopPropagation()
        onClose()
    }

    return(
        <div
            ref={ref}
            role="dialog"
            aria-label={label}
            onKeyDown={handleKeyDown}
            className={"absolute inset-x-0 z-10 rounded-md border border-border bg-surface p-2 shadow-map "+(above?"bottom-full mb-1.5":"top-full mt-1.5")}
        >
            {children}
        </div>
    )
}

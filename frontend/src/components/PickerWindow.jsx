import { useEffect, useLayoutEffect, useRef, useState } from "react";

// The small window that enters a date or a time (design.md, Picker window).
// Put it inside a "relative" wrapper that holds the field and nothing else: the window is as wide as that wrapper and sits 6px under it
// (above it when there is no room below, measured against the closest dialog).
// It closes on a tap outside the wrapper and on Escape. Escape must not reach the sheet under it, so it is stopped here.
// `onClose` is called for both; the parent decides what happens next (commit a value, return focus to the field).
// `below` keeps it under the field even on a low screen and scrolls it into view (the booking screen, which scrolls).
// `closeOnOutsideTap={false}` leaves outside taps to the parent (the window sheets, which must also keep the tap from reaching the sheet).
// Animation: it fades and grows in over 200 ms. To play the same animation backwards, the parent keeps it mounted, sets `closing`
// and removes it when `onExited` is called. Without `closing` it is just removed (the time wheels do that).
export default function PickerWindow({label,onClose,closing=false,onExited,closeOnOutsideTap=true,below=false,children}){
    const ref=useRef(null)
    const [above,setAbove]=useState(false)
    const [entered,setEntered]=useState(false)

    // One frame after mounting, so the browser has painted the hidden state and the change can animate.
    useEffect(()=>{
        const frame=requestAnimationFrame(()=>setEntered(true))
        return()=>cancelAnimationFrame(frame)
    },[])

    useEffect(()=>{
        if(!closing) return
        const timer=setTimeout(()=>onExited?.(),200)
        return()=>clearTimeout(timer)
    },[closing,onExited])

    // Runs once, before the first paint: the window is first placed below the field, so it can be measured there.
    useLayoutEffect(()=>{
        if(below) return
        const box=ref.current.getBoundingClientRect()
        const field=ref.current.parentElement.getBoundingClientRect()
        // Outside a sheet the screen itself is the limit.
        const dialog=ref.current.parentElement.closest("[role='dialog']")?.getBoundingClientRect()??{top:0,bottom:window.innerHeight}
        setAbove(box.bottom>dialog.bottom&&field.top-dialog.top>box.height+6)
    },[below])

    // After the 200ms entrance (plus its first frame), when the box has its full size: while it grows it measures smaller.
    useEffect(()=>{
        if(!below) return
        const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches
        const timer=setTimeout(()=>ref.current?.scrollIntoView({block:"nearest",behavior:reduced?"auto":"smooth"}),reduced?0:300)
        return()=>clearTimeout(timer)
    },[below])

    // A tap on the field itself is left to the field (it toggles the window); only taps outside the wrapper close it here.
    useEffect(()=>{
        if(!closeOnOutsideTap) return
        const handle=(event)=>{
            if(!closing&&!ref.current.parentElement.contains(event.target)) onClose()
        }
        document.addEventListener("pointerdown",handle)
        return()=>document.removeEventListener("pointerdown",handle)
    },[onClose,closing,closeOnOutsideTap])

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
            className={"absolute inset-x-0 z-10 scroll-my-2 rounded-md border border-border bg-surface p-2 shadow-map motion-safe:transition motion-safe:duration-200 "+(closing?"motion-safe:ease-out-reverse ":"motion-safe:ease-out ")+(above?"bottom-full mb-1.5 origin-bottom ":"top-full mt-1.5 origin-top ")+(entered&&!closing?"opacity-100 scale-y-100":"pointer-events-none opacity-0 scale-y-90")}
        >
            {children}
        </div>
    )
}

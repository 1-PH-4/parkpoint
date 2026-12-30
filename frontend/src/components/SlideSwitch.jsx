import { useRef, useState } from "react";

import useOwnTouchMove from "../hooks/useOwnTouchMove";

// Two-halves switch from design.md (Components, Slide switch): an orange thumb on a sunken track, tapped or dragged.
// `checked` is the state the app is in now (true = the right half); `onCommit` is called when the user picks the other one.
const DRAG_START=6 // px the finger may wobble and still count as a tap

export default function SlideSwitch({checked,onCommit,offLabel,onLabel,ariaLabel}){
    const trackRef=useRef(null)
    const thumbRef=useRef(null)
    const gesture=useRef(null)
    // The side of the thumb. It moves at once, without waiting for the router to change `checked`.
    const [side,setSide]=useState(checked)
    const [drag,setDrag]=useState(null) // 0..1 while the finger drags, else null
    // Setting state while rendering (guarded by the comparison) is React's way to react to a prop change without an extra render.
    const [seenChecked,setSeenChecked]=useState(checked)
    if(seenChecked!==checked){
        setSeenChecked(checked)
        setSide(checked)
    }

    useOwnTouchMove(trackRef,"x")

    const choose=(next)=>{
        if(next===side) return
        setSide(next)
        onCommit()
    }

    const position=drag??Number(side) // 0 = left, 1 = right
    // The thumb and the on-accent labels share it, so they move together; none while the finger drags.
    const slide=drag===null?"motion-safe:transition-[transform,clip-path] motion-safe:duration-300 motion-safe:ease-out":""

    const startDrag=(event)=>{
        if(event.pointerType==="mouse"&&event.button!==0) return
        gesture.current={x:event.clientX,position:null}
    }
    const moveDrag=(event)=>{
        const g=gesture.current
        if(!g) return
        const distance=event.clientX-g.x
        if(g.position===null&&Math.abs(distance)<DRAG_START) return
        // Capture only once it is a drag, so a plain tap still reaches the button under the finger.
        const thumb=thumbRef.current
        if(g.position===null){
            event.currentTarget.setPointerCapture(event.pointerId)
            // The thumb may still be sliding, so the drag starts from where it is on the screen, not from `side`.
            const moved=thumb.getBoundingClientRect().left-trackRef.current.getBoundingClientRect().left-thumb.offsetLeft
            g.base=moved/thumb.offsetWidth
        }
        g.position=Math.min(1,Math.max(0,g.base+distance/thumb.offsetWidth))
        setDrag(g.position)
    }
    const endDrag=()=>{
        const g=gesture.current
        gesture.current=null
        if(!g||g.position===null) return
        setDrag(null)
        choose(g.position>0.5)
    }

    const labelClass="h-12 flex-1 text-subhead leading-6"
    // A finger or mouse click anywhere flips the mode. A click from the keyboard or a screen reader (`detail` 0) chooses the half it is on.
    const half=(value,label)=>(
        <button
            type="button"
            aria-pressed={side===value}
            onClick={(event)=>choose(event.detail===0?value:!side)}
            className={"relative rounded-full text-ink-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink "+labelClass}
        >
            {label}
        </button>
    )

    return(
        <div
            ref={trackRef}
            role="group"
            aria-label={ariaLabel}
            onPointerDown={startDrag}
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            className="relative flex h-14 cursor-pointer touch-pan-y select-none rounded-full bg-surface-sunken p-1"
        >
            <span
                ref={thumbRef}
                aria-hidden="true"
                style={{transform:"translateX("+position*100+"%)"}}
                className={"absolute inset-y-1 right-1/2 left-1 rounded-full bg-accent shadow-mode-thumb "+slide}
            />
            {half(false,offLabel)}
            {half(true,onLabel)}
            {/* An on-accent copy of the labels, clipped to the thumb (as in DayStrip): on-accent exactly where the orange thumb is.
                The clip has the same duration and easing as the thumb, so they move together. */}
            <div
                aria-hidden="true"
                // Inline: the clip follows the thumb; the thumb is half of this box wide.
                style={{clipPath:"inset(0 "+(1-position)*50+"% 0 "+position*50+"% round var(--radius-full))"}}
                className={"pointer-events-none absolute inset-1 flex text-on-accent "+slide}
            >
                {[offLabel,onLabel].map((label)=>(
                    <span key={label} className={"flex items-center justify-center "+labelClass}>{label}</span>
                ))}
            </div>
            <span aria-live="polite" className="sr-only">{ariaLabel+": "+(side?onLabel:offLabel)}</span>
        </div>
    )
}

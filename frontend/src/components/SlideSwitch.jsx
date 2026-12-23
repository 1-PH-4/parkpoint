import { useEffect, useRef, useState } from "react";
import { ChevronRightRegular } from "@fluentui/react-icons";

import useOwnTouchMove from "../hooks/useOwnTouchMove";

// Slide switch from design.md (Components, Slide switch). `checked` is the state the app is in now;
// `onCommit` is called as soon as the user has slid it to the other side; the thumb finishes its move on its own.
const COMMIT_RATIO=0.7  // released at 70% of the way or further = commit; a tap does nothing
const FLICK_SPEED=0.5   // px per ms at the moment of release: toward the other side = a flick (commit), back = "I changed my mind" (snap back)
const FLICK_MIN_RATIO=0.2 // a flick commits only when the finger has gone at least 20% of the way
const SPEED_WINDOW_MS=60  // the speed is measured over this last part of the drag, so drag, stop, release is not a flick; longer dilutes a quick move back
const RESISTANCE=0.6    // past that point the thumb moves only 60% as far as the finger
// A curve that goes slightly past the end and comes back: the light spring after the release.
const SPRING="cubic-bezier(0.34,1.25,0.64,1)"

export default function SlideSwitch({checked,onCommit,offLabel,onLabel,ariaLabel}){
    const restProgress=checked?1:0
    const trackRef=useRef(null)
    const travelRef=useRef(null)
    const thumbRef=useRef(null)
    const gesture=useRef(null)
    const onCommitRef=useRef(onCommit)
    // null = at rest; a number 0..1 = where the thumb is during a drag or while it travels to the other side.
    const [progress,setProgress]=useState(null)
    const [dragging,setDragging]=useState(false)

    useOwnTouchMove(trackRef,"x")
    useEffect(()=>{
        onCommitRef.current=onCommit
    })
    // The thumb stays on the far side until the parent really flips `checked`; only then is it released to rest.
    // Resetting it right after onCommit made it jump back for a frame while the router was still changing screen.
    // Setting state while rendering (guarded by the comparison) is React's way to react to a prop change without an extra render.
    const [seenChecked,setSeenChecked]=useState(checked)
    if(seenChecked!==checked){
        setSeenChecked(checked)
        setProgress(null)
    }

    const shown=progress??restProgress
    // True past 70%, where letting go switches the mode even without a flick. The small allowance is for rounding (1-0.3 is not exactly 0.7).
    const armed=dragging&&Math.abs(shown-restProgress)>COMMIT_RATIO-0.001

    // Slide to the other side and tell the parent at once: the screen must not wait for the animation. The thumb keeps
    // sliding by its own transition (the switch stays mounted when the screen changes) and lands on the new side.
    const commit=()=>{
        setDragging(false)
        setProgress(1-restProgress)
        onCommitRef.current()
    }
    const snapBack=()=>{
        setDragging(false)
        setProgress(null)
    }
    // How far the finger has gone toward the other side, 0..1.
    const draggedTo=(clientX)=>{
        const g=gesture.current
        return Math.min(1,Math.max(0,(checked?-1:1)*(clientX-g.x)/g.travel))
    }

    // Speed of the finger just before the release in px per ms: above 0 toward the other side, below 0 back.
    const releaseSpeed=(event)=>{
        const {samples}=gesture.current
        // Where the finger was when the window started: a finger that stands still sends no events, so it is the last position before that.
        const from=samples.findLast((s)=>s.time<=event.timeStamp-SPEED_WINDOW_MS)??samples[0]
        const time=Math.min(SPEED_WINDOW_MS,Math.max(1,event.timeStamp-from.time))
        return (checked?-1:1)*(event.clientX-from.x)/time
    }

    // Pointer events cover finger and mouse; capture keeps them coming to the track when the finger leaves it.
    const startDrag=(event)=>{
        if(!dragging&&progress!==null) return // already on its way to the other side
        if(event.pointerType==="mouse"&&event.button!==0) return
        event.currentTarget.setPointerCapture(event.pointerId)
        gesture.current={x:event.clientX,travel:travelRef.current.clientWidth-thumbRef.current.offsetWidth,samples:[{x:event.clientX,time:event.timeStamp}]}
        setDragging(true)
    }
    const moveDrag=(event)=>{
        if(!gesture.current) return
        gesture.current.samples.push({x:event.clientX,time:event.timeStamp})
        const finger=draggedTo(event.clientX)
        const thumb=finger<COMMIT_RATIO?finger:COMMIT_RATIO+(finger-COMMIT_RATIO)*RESISTANCE
        setProgress(Math.abs(restProgress-thumb))
    }
    const endDrag=(event)=>{
        if(!gesture.current) return
        const finger=draggedTo(event.clientX)
        const speed=releaseSpeed(event)
        gesture.current=null
        const flick=speed>=FLICK_SPEED&&finger>=FLICK_MIN_RATIO
        const movedBack=speed<=-FLICK_SPEED
        if(flick||(finger>=COMMIT_RATIO&&!movedBack)) commit()
        else snapBack()
    }
    const cancelDrag=()=>{
        if(!gesture.current) return
        gesture.current=null
        snapBack()
    }
    const handleKeyDown=(event)=>{
        if(event.key!=="Enter"&&event.key!==" ") return
        event.preventDefault()
        if(progress===null) commit()
    }

    // TalkBack and VoiceOver activate with a double tap that arrives as a bare click. `detail` counts real clicks of a finger or
    // mouse (1 and up, also after a drag), so only a click made by software has 0: a normal tap still does nothing.
    const handleClick=(event)=>{
        if(event.detail===0&&progress===null) commit()
    }

    // No transition classes at all while dragging: even without a duration class, "transition-transform" takes 150ms,
    // so the thumb would always chase the finger. Only opacity and transform change (the track color is a fading overlay), plus the color of the arrow.
    const fade=dragging?"":"motion-safe:transition-opacity motion-safe:duration-300 motion-safe:ease-out"
    const slide=dragging?"":"motion-safe:transition-transform motion-safe:duration-300"
    // One arrow: it turns from right (0deg) to left (180deg) and mixes its color with the place of the thumb.
    // The plain "transition" class covers transform and color; the same time and curve as the thumb, so both finish together.
    const turn=dragging?"":"motion-safe:transition motion-safe:duration-300"
    const arrow={
        transform:"rotate("+shown*180+"deg)",
        color:"color-mix(in srgb, var(--color-accent) "+shown*100+"%, var(--color-ink-muted))",
        transitionTimingFunction:SPRING,
    }

    return(
        <div
            ref={trackRef}
            role="switch"
            aria-checked={checked}
            aria-label={ariaLabel}
            tabIndex={0}
            onKeyDown={handleKeyDown}
            onClick={handleClick}
            onPointerDown={startDrag}
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onPointerCancel={cancelDrag}
            className="relative h-14 cursor-pointer touch-pan-y select-none rounded-full bg-surface-sunken shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
            <span aria-hidden="true" style={{opacity:shown}} className={"absolute inset-0 rounded-full bg-accent shadow-switch-on "+fade}/>
            <span style={{opacity:1-shown}} className={"absolute inset-0 flex items-center justify-center text-segment text-ink-muted "+fade}>{offLabel}</span>
            <span style={{opacity:shown}} className={"absolute inset-0 flex items-center justify-center text-segment text-on-accent "+fade}>{onLabel}</span>
            {/* The thumb moves inside a box as wide as its travel; 100cqw is that box's width. */}
            <div ref={travelRef} className="@container absolute inset-1">
                {/* Two elements: the outer one follows the finger at once, the inner one grows smoothly when "armed". */}
                <span
                    ref={thumbRef}
                    style={{transform:"translateX(calc("+shown+" * (100cqw - 3rem)))",transitionTimingFunction:SPRING}}
                    className={"absolute top-0 left-0 size-12 "+slide}
                >
                    <span className={"relative flex size-full items-center justify-center rounded-full bg-surface shadow-switch-thumb motion-safe:transition-transform motion-safe:duration-120 "+(armed?"scale-110":"")}>
                        <ChevronRightRegular fontSize={20} aria-hidden="true" style={arrow} className={turn}/>
                    </span>
                </span>
            </div>
        </div>
    )
}

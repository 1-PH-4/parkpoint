import { useEffect, useRef, useState } from "react";
import { ChevronLeftRegular, ChevronRightRegular } from "@fluentui/react-icons";

// Slide switch from design.md (Components, Slide switch). `checked` is the state the app is in now;
// `onCommit` is called after the user has slid (or tapped) it to the other side and the thumb has arrived.
const THUMB_PX=48
const TAP_PX=5          // moved less than this = a tap
const COMMIT_RATIO=0.7  // dragged past 70% of the way = commit
const FLICK_SPEED=0.5   // px per ms, the same value as the bottom sheet
// Must match the duration classes below (duration-220).
const COMMIT_MS=220

export default function SlideSwitch({checked,onCommit,offLabel,onLabel,ariaLabel}){
    const restProgress=checked?1:0
    const travelRef=useRef(null)
    const gesture=useRef(null)
    const timer=useRef(null)
    const onCommitRef=useRef(onCommit)
    // null = at rest; a number 0..1 = where the thumb is during a drag or while it travels to the other side.
    const [progress,setProgress]=useState(null)
    // "drag": no transition (1:1 with the finger), "commit": 220ms ease-out, "back": 160ms ease-in.
    const [phase,setPhase]=useState("back")
    const [reduceMotion]=useState(()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches)

    useEffect(()=>{
        onCommitRef.current=onCommit
    })
    useEffect(()=>()=>clearTimeout(timer.current),[])
    // The thumb stays on the far side until the parent really flips `checked`; only then is it released to rest.
    // Resetting it right after onCommit made it jump back for a frame while the router was still changing screen.
    // Setting state while rendering (guarded by the comparison) is React's way to react to a prop change without an extra render.
    const [seenChecked,setSeenChecked]=useState(checked)
    if(seenChecked!==checked){
        setSeenChecked(checked)
        setProgress(null)
    }

    const shown=progress??restProgress

    // Slide to the other side, wait for the thumb to arrive, then tell the parent.
    const commit=()=>{
        setPhase("commit")
        setProgress(1-restProgress)
        timer.current=setTimeout(()=>onCommitRef.current(),reduceMotion?0:COMMIT_MS)
    }
    const snapBack=()=>{
        setPhase("back")
        setProgress(null)
    }

    // Pointer events cover finger and mouse; capture keeps them coming to the track when the finger leaves it.
    const startDrag=(event)=>{
        if(phase==="commit"&&progress!==null) return
        if(event.pointerType==="mouse"&&event.button!==0) return
        event.currentTarget.setPointerCapture(event.pointerId)
        gesture.current={x:event.clientX,time:event.timeStamp,travel:travelRef.current.clientWidth-THUMB_PX}
        setPhase("drag")
    }
    const moveDrag=(event)=>{
        const g=gesture.current
        if(!g) return
        setProgress(Math.min(1,Math.max(0,restProgress+(event.clientX-g.x)/g.travel)))
    }
    const endDrag=(event)=>{
        const g=gesture.current
        if(!g) return
        gesture.current=null
        // +1 when the finger moved toward the other side, -1 when it moved the wrong way.
        const toward=(checked?-1:1)*(event.clientX-g.x)
        const speed=toward/Math.max(1,event.timeStamp-g.time)
        if(Math.abs(event.clientX-g.x)<TAP_PX||toward/g.travel>=COMMIT_RATIO||speed>FLICK_SPEED) commit()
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

    // Only opacity and transform change, so the track color is a fading overlay.
    const motion=phase==="drag"?"":phase==="commit"
        ?"motion-safe:duration-220 motion-safe:ease-out"
        :"motion-safe:duration-160 motion-safe:ease-in"

    return(
        <div
            role="switch"
            aria-checked={checked}
            aria-label={ariaLabel}
            tabIndex={0}
            onKeyDown={handleKeyDown}
            onPointerDown={startDrag}
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onPointerCancel={cancelDrag}
            className="relative h-14 cursor-pointer touch-pan-y select-none rounded-full bg-surface-sunken shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
            <span aria-hidden="true" style={{opacity:shown}} className={"absolute inset-0 rounded-full bg-accent shadow-switch-on motion-safe:transition-opacity "+motion}/>
            <span style={{opacity:1-shown}} className={"absolute inset-0 flex items-center justify-center text-segment text-ink-muted motion-safe:transition-opacity "+motion}>{offLabel}</span>
            <span style={{opacity:shown}} className={"absolute inset-0 flex items-center justify-center text-segment text-on-accent motion-safe:transition-opacity "+motion}>{onLabel}</span>
            {/* The thumb moves inside a box as wide as its travel; 100cqw is that box's width. */}
            <div ref={travelRef} className="@container absolute inset-1">
                <span
                    style={{transform:"translateX(calc("+shown+" * (100cqw - 3rem)))"}}
                    className={"absolute top-0 left-0 flex size-12 items-center justify-center rounded-full bg-surface shadow-switch-thumb motion-safe:transition-transform "+motion}
                >
                    <ChevronRightRegular fontSize={20} aria-hidden="true" style={{opacity:1-shown}} className={"absolute text-ink-muted motion-safe:transition-opacity "+motion}/>
                    <ChevronLeftRegular fontSize={20} aria-hidden="true" style={{opacity:shown}} className={"absolute text-accent motion-safe:transition-opacity "+motion}/>
                </span>
            </div>
        </div>
    )
}

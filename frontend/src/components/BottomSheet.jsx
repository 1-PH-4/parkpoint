import { useEffect, useId, useRef, useState } from "react";
import { DismissRegular } from "@fluentui/react-icons";

import useOwnTouchMove from "../hooks/useOwnTouchMove";
import { strings } from "../lib/strings";

const FOCUSABLE="button:not(:disabled), input:not(:disabled), a[href], [tabindex]:not([tabindex='-1'])";

// Drag to close: past 40% of the sheet height, or a quick flick (0.5 px per ms), closes the sheet.
const CLOSE_RATIO=0.4
const FLICK_SPEED=0.5

// Must match the closing duration class below (duration-160).
const CLOSE_MS=160

// Generic modal sheet. It fills the closest "relative" parent, so anything outside that parent stays visible.
// `handle` swaps the close X for a drag handle (drag down or tap the scrim to close). Without a `title`, pass `ariaLabel`.
// The sheet slides in and out (design.md, Motion). `onClosing` is called once, when the closing starts (the parent can show
// the screen underneath at once); `onClose` is called after the closing animation has finished (the parent removes the sheet).
// `onDismiss` replaces closing for the scrim tap, Escape and a drag down: the parent decides what they do
// (an open picker window closes instead of the sheet).
// `locked` ignores the scrim tap, Escape and the drag (a request is running); the `close` function still works, so the screen can close the sheet itself.
// `children` can be a function that receives `close`, for a button inside the sheet that must close it with the animation.
// `titleAction` (with `handle` and `title`) puts a node at the right of a left-aligned title; it can also be a function that receives `close`.
// `bleed` (with `handle`, no title) lays the handle over the first child, which then reaches the top edge, and removes the body padding:
// the spot sheet starts with a full-width photo. `overlay` is drawn above the scrim and under the sheet and takes no taps
// (the selected pin of the spot sheet stays bright there).
export default function BottomSheet({title,ariaLabel,handle=false,bleed=false,overlay,titleAction,onDismiss,onClosing,onClose,locked=false,children}){
    const dialogRef=useRef(null)
    const handleRef=useRef(null)
    const dragStart=useRef(null)
    const onCloseRef=useRef(onClose)
    const onClosingRef=useRef(onClosing)
    const titleId=useId()
    const [dragY,setDragY]=useState(0)
    const [dragging,setDragging]=useState(false)
    // "enter": mounted below the screen, "open": in place, "closing": sliding out. With reduced motion there is no travel.
    const [reduceMotion]=useState(()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    const [phase,setPhase]=useState(()=>reduceMotion?"open":"enter")

    useOwnTouchMove(handleRef)
    useEffect(()=>{
        onCloseRef.current=onClose
        onClosingRef.current=onClosing
    })

    // On open: remember what had focus, move focus into the sheet, lock page scroll. On close: undo.
    useEffect(()=>{
        const opener=document.activeElement
        const overflow=document.body.style.overflow
        document.body.style.overflow="hidden"
        // preventScroll: the sheet starts below the screen, and focusing it would scroll the clipped parent to reveal it.
        dialogRef.current.focus({preventScroll:true})
        return()=>{
            document.body.style.overflow=overflow
            opener?.focus?.({preventScroll:true})
        }
    },[])

    // Wait two frames so the browser paints the sheet below the screen first, then slide it up.
    useEffect(()=>{
        if(phase!=="enter") return
        let inner
        const outer=requestAnimationFrame(()=>{
            inner=requestAnimationFrame(()=>setPhase("open"))
        })
        return()=>{
            cancelAnimationFrame(outer)
            cancelAnimationFrame(inner)
        }
    },[phase])

    // Tell the parent when the closing starts (every way of closing ends up here), and again when the sheet has left the screen.
    useEffect(()=>{
        if(phase!=="closing") return
        onClosingRef.current?.()
        const timer=setTimeout(()=>onCloseRef.current(),reduceMotion?0:CLOSE_MS)
        return()=>clearTimeout(timer)
    },[phase,reduceMotion])

    const close=()=>setPhase("closing")
    const dismiss=()=>{
        if(locked) return
        onDismiss?onDismiss():close()
    }

    // Escape closes; Tab and Shift+Tab loop inside the sheet (focus trap).
    const handleKeyDown=(event)=>{
        if(event.key==="Escape") dismiss()
        if(event.key!=="Tab") return

        // tabIndex -1 (for example the unchecked radio of a group) is not reachable by Tab, so it must not end the loop.
        const items=[...dialogRef.current.querySelectorAll(FOCUSABLE)].filter((item)=>item.tabIndex>=0)
        const first=items[0]
        const last=items.at(-1)
        const active=document.activeElement

        if(!items.length){
            event.preventDefault()
        }else if(event.shiftKey&&(active===first||active===dialogRef.current)){
            event.preventDefault()
            last.focus()
        }else if(!event.shiftKey&&active===last){
            event.preventDefault()
            first.focus()
        }
    }

    // Pointer events cover finger and mouse. setPointerCapture keeps the events coming to the header even if the finger leaves it.
    const startDrag=(event)=>{
        if(locked) return
        event.currentTarget.setPointerCapture(event.pointerId)
        dragStart.current={y:event.clientY,time:event.timeStamp}
        setDragging(true)
    }
    const moveDrag=(event)=>{
        if(!dragStart.current) return
        setDragY(Math.max(0,event.clientY-dragStart.current.y))
    }
    const endDrag=(event)=>{
        if(!dragStart.current) return
        const distance=Math.max(0,event.clientY-dragStart.current.y)
        const speed=distance/Math.max(1,event.timeStamp-dragStart.current.time)
        dragStart.current=null
        setDragging(false)
        // Closing continues from where the finger let go, because the transform changes from dragY to 100%.
        if(!locked&&(distance>CLOSE_RATIO*dialogRef.current.offsetHeight||(distance>0&&speed>FLICK_SPEED))){
            if(onDismiss){
                setDragY(0)
                onDismiss()
            }else close()
        }else setDragY(0)
    }

    const closing=phase==="closing"
    // Slower and decelerating when it arrives, quicker and accelerating when it leaves.
    const motion=closing
        ?"motion-safe:transition-transform motion-safe:duration-160 motion-safe:ease-in"
        :"motion-safe:transition-transform motion-safe:duration-220 motion-safe:ease-out"
    const scrimMotion=closing
        ?"motion-safe:transition-opacity motion-safe:duration-160 motion-safe:ease-in"
        :"motion-safe:transition-opacity motion-safe:duration-220 motion-safe:ease-out"
    // The one inline style: Tailwind cannot express a value that changes while the finger moves.
    const transform=phase==="open"?(handle?"translateY("+dragY+"px)":"none"):"translateY(100%)"

    return(
        // While closing, taps pass through to the screen underneath. pb-keyboard lifts the sheet onto the open keyboard; a sheet that
        // no longer fits gets shorter (max-h-full), so its header stays visible and its body scrolls.
        <div className={"absolute inset-0 z-30 flex flex-col justify-end pt-8 pb-keyboard"+(closing?" pointer-events-none":"")}>
            <div aria-hidden="true" onClick={dismiss}className={"absolute inset-0 bg-scrim "+scrimMotion+(phase==="open"?" opacity-100":" opacity-0")}/>
            {overlay&&<div aria-hidden="true" className="pointer-events-none absolute inset-0">{overlay}</div>}
            <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={title?titleId:undefined}
                aria-label={title?undefined:ariaLabel}
                tabIndex={-1}
                onKeyDown={handleKeyDown}
                style={{transform}}
                className={"relative mx-auto flex max-h-full w-full max-w-120 flex-col rounded-t-lg bg-surface shadow-sheet outline-none "+(bleed?"overflow-hidden ":"")+(dragging?"":motion)}
            >
                {handle?(
                    // The drag gesture lives on this header only, never on the scrolling body.
                    <div
                        ref={handleRef}
                        onPointerDown={startDrag}
                        onPointerMove={moveDrag}
                        onPointerUp={endDrag}
                        onPointerCancel={endDrag}
                        className={bleed
                            ?"absolute inset-x-0 top-0 z-10 flex h-touch touch-none flex-col pt-2"
                            :"flex min-h-touch flex-none touch-none flex-col px-gutter pt-3"}
                    >
                        <div aria-hidden="true" className={"mx-auto h-1.25 w-10 rounded-full "+(bleed?"bg-handle-on-photo":"bg-border-control")}/>
                        {title&&(titleAction
                            ?(
                                // Title at the left, an action at the right. The action stops pointer-down so a tap on it never starts a drag.
                                <div className="mt-3 flex items-center justify-between gap-2">
                                    <h2 id={titleId} className="min-w-0 text-title">{title}</h2>
                                    <div onPointerDown={(event)=>event.stopPropagation()} className="-my-2 shrink-0">
                                        {typeof titleAction==="function"?titleAction(close):titleAction}
                                    </div>
                                </div>
                            )
                            :<h2 id={titleId} className="mt-3 text-title">{title}</h2>)}
                    </div>
                ):(
                    <div className="flex flex-none items-start justify-between bg-surface px-gutter pt-4">
                        <h2 id={titleId} className="text-title">{title}</h2>
                        <button
                            type="button"
                            onClick={close}
                            aria-label={strings.common.close}
                            className="press flex h-touch w-touch items-center justify-center rounded-full active:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                        >
                            <DismissRegular fontSize={24} aria-hidden="true"/>
                        </button>
                    </div>
                )}
                <div className={"min-h-0 flex-1 overflow-y-auto overscroll-contain "+(bleed?"":"px-gutter pt-2 pb-4")}>
                    {typeof children==="function"?children(close):children}
                </div>
            </div>
        </div>
    )
}

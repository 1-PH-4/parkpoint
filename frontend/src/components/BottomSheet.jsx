import { useEffect, useId, useRef, useState } from "react";
import { X } from "@phosphor-icons/react";

import { strings } from "../lib/strings";

const FOCUSABLE="button:not(:disabled), input:not(:disabled), a[href], [tabindex]:not([tabindex='-1'])";

// Drag to close: past 40% of the sheet height, or a quick flick (0.5 px per ms), closes the sheet.
const CLOSE_RATIO=0.4
const FLICK_SPEED=0.5

// Generic modal sheet. It fills the closest "relative" parent, so anything outside that parent stays visible.
// `handle` swaps the close X for a drag handle (drag down or tap the scrim to close). Without a `title`, pass `ariaLabel`.
export default function BottomSheet({title,ariaLabel,handle=false,onClose,children}){
    const dialogRef=useRef(null)
    const dragStart=useRef(null)
    const titleId=useId()
    const [dragY,setDragY]=useState(0)
    const [dragging,setDragging]=useState(false)

    // On open: remember what had focus, move focus into the sheet, lock page scroll. On close: undo.
    useEffect(()=>{
        const opener=document.activeElement
        const overflow=document.body.style.overflow
        document.body.style.overflow="hidden"
        dialogRef.current.focus()
        return()=>{
            document.body.style.overflow=overflow
            opener?.focus?.()
        }
    },[])

    // Escape closes; Tab and Shift+Tab loop inside the sheet (focus trap).
    const handleKeyDown=(event)=>{
        if(event.key==="Escape") onClose()
        if(event.key!=="Tab") return

        const items=[...dialogRef.current.querySelectorAll(FOCUSABLE)]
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
        if(distance>CLOSE_RATIO*dialogRef.current.offsetHeight||(distance>0&&speed>FLICK_SPEED)) onClose()
        else setDragY(0)
    }

    return(
        <div className="absolute inset-0 z-30 flex flex-col justify-end pt-8">
            <div aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-scrim"/>
            <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={title?titleId:undefined}
                aria-label={title?undefined:ariaLabel}
                tabIndex={-1}
                onKeyDown={handleKeyDown}
                // The one inline style: Tailwind cannot express a value that changes while the finger moves.
                style={handle?{transform:"translateY("+dragY+"px)"}:undefined}
                className={"relative mx-auto flex max-h-full w-full max-w-120 flex-col rounded-t-lg bg-surface shadow-sheet outline-none "+(dragging?"":"motion-safe:transition-transform motion-safe:duration-150")}
            >
                {handle?(
                    // The drag gesture lives on this header only, never on the scrolling body.
                    <div
                        onPointerDown={startDrag}
                        onPointerMove={moveDrag}
                        onPointerUp={endDrag}
                        onPointerCancel={endDrag}
                        className="flex min-h-touch flex-none touch-none flex-col px-gutter pt-3"
                    >
                        <div aria-hidden="true" className="mx-auto h-1.25 w-10 rounded-full bg-border-control"/>
                        {title&&<h2 id={titleId} className="mt-3 text-title">{title}</h2>}
                    </div>
                ):(
                    <div className="flex flex-none items-start justify-between bg-surface px-gutter pt-4">
                        <h2 id={titleId} className="text-title">{title}</h2>
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label={strings.common.close}
                            className="flex h-touch w-touch items-center justify-center rounded-full active:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                        >
                            <X size={24} weight="bold" aria-hidden="true"/>
                        </button>
                    </div>
                )}
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-gutter pt-2 pb-4">
                    {children}
                </div>
            </div>
        </div>
    )
}

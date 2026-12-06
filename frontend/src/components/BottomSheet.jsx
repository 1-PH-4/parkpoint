import { useEffect, useId, useRef } from "react";
import { X } from "@phosphor-icons/react";

import { strings } from "../lib/strings";

const FOCUSABLE="button:not(:disabled), input:not(:disabled), a[href], [tabindex]:not([tabindex='-1'])";

// Generic modal sheet. It fills the closest "relative" parent, so anything outside that parent stays visible.
export default function BottomSheet({title,onClose,children}){
    const dialogRef=useRef(null)
    const titleId=useId()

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

        if(event.shiftKey&&(active===first||active===dialogRef.current)){
            event.preventDefault()
            last.focus()
        }else if(!event.shiftKey&&active===last){
            event.preventDefault()
            first.focus()
        }
    }

    return(
        <div className="absolute inset-0 z-30 flex flex-col justify-end">
            <div aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-scrim"/>
            <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                tabIndex={-1}
                onKeyDown={handleKeyDown}
                className="relative mx-auto max-h-full w-full max-w-120 scroll-pt-15 overflow-y-auto overscroll-contain rounded-t-lg bg-surface shadow-sheet outline-none"
            >
                {/* Sticky, so the close button stays reachable when a tall sheet scrolls. */}
                <div className="sticky top-0 z-10 flex items-start justify-between bg-surface px-gutter pt-4">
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
                <div className="px-gutter pt-2 pb-4">
                    {children}
                </div>
            </div>
        </div>
    )
}

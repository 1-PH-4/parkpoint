import { useEffect, useId, useRef } from "react";
import { DismissRegular } from "@fluentui/react-icons";

import useOwnTouchMove from "../hooks/useOwnTouchMove";
import useSheetMotion from "../hooks/useSheetMotion";
import { strings } from "../lib/strings";

const FOCUSABLE="button:not(:disabled), input:not(:disabled), a[href], [tabindex]:not([tabindex='-1'])";

// Generic modal sheet. It fills the closest "relative" parent, so anything outside that parent stays visible.
// `handle` swaps the close X for a drag handle (drag down or tap the scrim to close). Without a `title`, pass `ariaLabel`.
// The sheet slides in and out and follows the finger (design.md, Motion; hooks/useSheetMotion). `onClosing(true)` is called when the
// closing starts (the parent can show the screen underneath at once) and `onClosing(false)` if the sheet is caught and opened again;
// `onClose` is called once, after the sheet has left the screen (the parent removes it).
// `onDismiss` replaces closing for the scrim tap, Escape and a drag down: the parent decides what they do
// (an open picker window closes instead of the sheet).
// `locked` ignores the scrim tap, Escape and the drag (a request is running); the `close` function still works, so the screen can close the sheet itself.
// `children` can be a function that receives `close`, for a button inside the sheet that must close it with the animation.
// `titleAction` (with `handle` and `title`) puts a node at the right of a left-aligned title; it can also be a function that receives `close`.
// `overMap` (a sheet over the map) has its own scrim and shadow, which differ in the dark theme.
// `coverNav` lets the sheet and its scrim reach the bottom of the screen, over the bottom navigation.
// `card` (the spot card) draws no header and no background: `children` gets {cardDrag, closing, close, stretchTo} and lays out the
// whole sheet itself, with `cardDrag` spread on what the sheet can be dragged by. `stretch`, `expanded`, `onSettle` and `instant`:
// see hooks/useSheetMotion. A card is as high as its content, also into the strip above other sheets.
// `overlay` is drawn above the scrim and under the sheet and takes no taps (the selected pin stays bright there).
export default function BottomSheet({title,ariaLabel,handle=false,card=false,overlay,titleAction,onDismiss,stretch,expanded,onSettle,instant,onClosing,onClose,locked=false,coverNav=false,overMap=false,children}){
    const handleRef=useRef(null)
    const titleId=useId()
    const {dialogRef,scrimRef,closing,close,dismiss,stretchTo,dragHandlers,cardHandlers}=useSheetMotion({locked,onDismiss,onClosing,onClose,stretch,expanded,onSettle,instant})

    useOwnTouchMove(handleRef)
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

    return(
        // While closing, taps pass through to the screen underneath, but the sheet itself can still be caught by its header. pb-keyboard lifts the sheet onto the open keyboard; a sheet that
        // no longer fits gets shorter (max-h-full), so its header stays visible and its body scrolls.
        <div
            // Inline: moves the bottom edge below the parent by the height of the navigation, which then no longer lies under the sheet.
            style={coverNav?{bottom:"calc(-1 * var(--sheet-cover, 0px))","--nav-height":"0px"}:undefined}
            className={"absolute inset-0 z-30 flex flex-col justify-end overflow-clip pt-8 pb-keyboard"+(closing?" pointer-events-none":"")}>
            <div ref={scrimRef} aria-hidden="true" onClick={dismiss} className={"absolute inset-0 "+(overMap?"bg-scrim-map":"bg-scrim")}/>
            {overlay&&<div aria-hidden="true" className="pointer-events-none absolute inset-0">{overlay}</div>}
            <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={title?titleId:undefined}
                aria-label={title?undefined:ariaLabel}
                tabIndex={-1}
                onKeyDown={handleKeyDown}
                // after: more sheet below the screen edge, seen only when the sheet is pulled or bounces above its place.
                className={"relative mx-auto flex w-full max-w-120 flex-col rounded-t-sheet outline-none "+(card?"shrink-0 ":"max-h-full bg-surface "+(overMap?"shadow-sheet-map ":"shadow-sheet "))+"after:absolute after:inset-x-0 after:top-full after:-mt-px after:h-24 after:bg-surface"+(closing?" pointer-events-auto":"")}
            >
                {card?children({cardDrag:cardHandlers,closing,close,stretchTo}):(<>
                {handle?(
                    // The drag gesture lives on this header only, never on the scrolling body.
                    <div
                        ref={handleRef}
                        {...dragHandlers}
                        className="flex min-h-touch flex-none touch-none flex-col px-gutter pt-3"
                    >
                        <div aria-hidden="true" className="mx-auto h-1.25 w-10 rounded-full bg-sheet-handle"/>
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
                            className="press flex h-touch w-touch items-center justify-center rounded-full active:bg-surface-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                        >
                            <DismissRegular fontSize={24} aria-hidden="true"/>
                        </button>
                    </div>
                )}
                {/* No taps on the content while closing: a button there could run its action twice. */}
                <div className={"min-h-0 flex-1 overflow-y-auto overscroll-contain px-gutter pt-2 pb-sheet"+(closing?" pointer-events-none":"")}>
                    {typeof children==="function"?children(close):children}
                </div>
                </>)}
            </div>
        </div>
    )
}

import { useEffect, useLayoutEffect, useRef, useState } from "react";

import cardDragHandlers from "./cardDragHandlers";

// Drag to close: released past 40% of the sheet height, or with a flick (0.5 px per ms) downwards. An upward flick keeps it open.
const CLOSE_RATIO=0.4
const FLICK_SPEED=0.5
const SPEED_WINDOW_MS=100 // the release speed comes from the end of the drag, not from the whole of it
const MAX_SPEED=3 // keeps the bounce of a very hard flick small
// Stiffness of the spring, per ms. Opening settles in about 220ms. Closing is softer (about 340ms, half of the way in 70ms), so there is time to catch it.
const OPEN_SPRING=0.03
const CLOSE_SPRING=0.025
const OVERDRAG=16 // the sheet never goes further than this above its open position, px

// Above the open position the sheet follows the finger less and less. `lift` is the way the finger went up, the result the sheet's.
const resist=(lift)=>lift*OVERDRAG/(lift+OVERDRAG)
const unresist=(shown)=>shown*OVERDRAG/(OVERDRAG-Math.min(shown,OVERDRAG-1))

// Moves a bottom sheet: it slides in, follows the finger, and after release springs to open or closed with the finger's speed.
// The position `y` is in px below the open place (0 = open, the sheet height = gone). A `stretch` sheet (the spot card) has a second
// open place above it: at y<0 the sheet does not move up but grows by -y (features/map/useCardStretch), up to the detail. It is written straight to the elements
// through refs, so dragging does not render React on every move; the scrim's opacity follows it.
// `onClosing(true)` comes when the closing starts and `onClosing(false)` if the sheet is caught and opened again;
// `onClose` once, when it has left the screen.
// `expanded` asks a stretch sheet to be grown or not; `onSettle(expanded)` tells where it came to rest.
// `instant` puts the sheet in its open place before the first paint, without sliding in (a return to it).
export default function useSheetMotion({locked,onDismiss,onClosing,onClose,stretch,expanded=false,onSettle,instant=false}){
    const dialogRef=useRef(null)
    const scrimRef=useRef(null)
    const y=useRef(0)
    const frame=useRef(0)
    const goal=useRef(0) // where the spring is heading
    const moving=useRef(false)
    const wanted=useRef(expanded) // the open place it rests at or heads to: the detail (true) or the card
    const drag=useRef(null) // the finger on the header, or null
    const isClosing=useRef(false)
    const pending=useRef(null) // a finger on the card that has not yet shown where it is going
    const dragged=useRef(false) // the click that follows a drag must not press a button
    const committed=useRef(false) // closed by a button: its action is done, so catching the sheet cannot open it again
    const [closing,setClosing]=useState(false)
    const [reduceMotion]=useState(()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches)

    // The spring and late requests call these long after the render they started in, so the newest ones are read from a ref.
    const callbacks=useRef({onClosing,onClose,onSettle})
    useEffect(()=>{callbacks.current={onClosing,onClose,onSettle}})

    // How far the sheet grows above its open place; 0 for every sheet but the spot card.
    const reach=()=>stretch?stretch.measure(dialogRef.current).open:0

    const place=(next)=>{
        const dialog=dialogRef.current
        y.current=next
        stretch?.set(dialog,Math.max(0,-next))
        const moved=stretch?Math.max(0,next):next
        dialog.style.transform=moved?"translateY("+moved+"px)":""
        scrimRef.current.style.opacity=1-Math.min(1,Math.max(0,next/dialog.offsetHeight))
    }

    // A critically damped spring from the current position to `to`, starting with `speed` (px per ms). Computed from the time
    // that has passed, so it is the same on every screen. Cancelling the frame stops it where it is.
    const springTo=(to,speed,onEnd)=>{
        cancelAnimationFrame(frame.current)
        const stiffness=isClosing.current?CLOSE_SPRING:OPEN_SPRING
        const distance=y.current-to
        // Between the card and the detail a fast spring must not overshoot the card: the whole sheet would jump.
        const side=stretch&&to===0?Math.sign(distance):0
        const floor=-reach()-OVERDRAG // a fast release must not fly further up than a finger can pull
        goal.current=to
        moving.current=true
        let start
        const step=(now)=>{
            start??=now
            const t=now-start
            const rest=(distance+(speed+stiffness*distance)*t)*Math.exp(-stiffness*t)
            // Closing is over as soon as the sheet is off the screen; opening when it has come to rest.
            const done=reduceMotion||(isClosing.current?rest>-1:(side&&rest*side<=0)||(Math.abs(rest)<0.5&&t>50))
            place(done?to:Math.max(floor,to+rest))
            moving.current=!done
            if(done) onEnd?.()
            else frame.current=requestAnimationFrame(step)
        }
        if(reduceMotion) place(to)
        frame.current=requestAnimationFrame(step)
    }

    const slideOut=(speed)=>{
        if(!isClosing.current){
            isClosing.current=true
            setClosing(true)
            callbacks.current.onClosing?.(true)
        }
        // The card's own height: the detail is not part of the way out.
        const gone=stretch?stretch.measure(dialogRef.current).card:dialogRef.current.offsetHeight
        springTo(gone,speed,()=>callbacks.current.onClose())
    }

    // To an open place: the card (or an ordinary sheet), or with `open` the detail.
    const slideIn=(speed,open=false)=>{
        if(isClosing.current){
            isClosing.current=false
            setClosing(false)
            callbacks.current.onClosing?.(false)
        }
        wanted.current=open
        springTo(open?-reach():0,speed,()=>{
            stretch?.rest(dialogRef.current,open)
            callbacks.current.onSettle?.(open)
        })
    }

    // For buttons. While a finger holds the sheet it only notes the wish, and the release carries it out.
    const close=()=>{
        if(!dialogRef.current) return // a request finished after the sheet was removed
        committed.current=true
        if(!drag.current&&!isClosing.current) slideOut(0)
    }

    // For the scrim and Escape.
    const dismiss=()=>{
        if(locked||isClosing.current) return
        onDismiss?onDismiss():slideOut(0)
    }

    // Before the first paint: put the sheet below the screen, then let it slide up.
    useLayoutEffect(()=>{
        if(!isClosing.current) place(reduceMotion||instant?(expanded?-reach():0):dialogRef.current.offsetHeight)
        slideIn(0,expanded)
        return()=>cancelAnimationFrame(frame.current)
    },[])

    // The route changed under the sheet (the Back button).
    useEffect(()=>{
        if(stretch&&!drag.current&&!isClosing.current&&wanted.current!==expanded) slideIn(0,expanded)
    },[expanded])

    // A turned phone or an open keyboard changes the room the detail has.
    useEffect(()=>{
        if(!stretch) return
        const fit=()=>{
            if(drag.current||isClosing.current) return
            cancelAnimationFrame(frame.current)
            moving.current=false
            place(wanted.current?-reach():0)
            stretch.rest(dialogRef.current,wanted.current)
        }
        window.addEventListener("resize",fit)
        return()=>window.removeEventListener("resize",fit)
    },[])

    // Pointer events cover finger and mouse. setPointerCapture keeps the events coming to the header even if the finger leaves it.
    // `start` is where a touch began before it was known to be a drag: a short flick has no other point to measure from.
    const grab=(event,start)=>{
        event.currentTarget.setPointerCapture(event.pointerId)
        cancelAnimationFrame(frame.current) // caught: it stays where it is and goes on from there
        moving.current=false
        const top=-reach() // above this the sheet resists
        const from=y.current<top?top-unresist(top-y.current):y.current
        drag.current={id:event.pointerId,offset:from-event.clientY,moves:[...(start?[start]:[]),{y:event.clientY,time:event.timeStamp}]}
    }
    const onPointerDown=(event)=>{
        if(!locked&&!drag.current&&event.button===0) grab(event)
    }
    const onPointerMove=(event)=>{
        const current=drag.current
        if(current?.id!==event.pointerId) return
        current.moves.push({y:event.clientY,time:event.timeStamp})
        while(event.timeStamp-current.moves[0].time>SPEED_WINDOW_MS) current.moves.shift()
        const raw=current.offset+event.clientY
        const top=-reach()
        place(raw<top?top-resist(top-raw):Math.min(raw,dialogRef.current.offsetHeight))
    }
    const onPointerUp=(event)=>{
        const current=drag.current
        if(current?.id!==event.pointerId) return
        drag.current=null
        // Only the last moves count; a finger that rested before lifting has no speed.
        const first=current.moves.find((move)=>event.timeStamp-move.time<=SPEED_WINDOW_MS)
        const measured=first&&event.type!=="pointercancel"?(event.clientY-first.y)/Math.max(16,event.timeStamp-first.time):0
        const speed=Math.max(-MAX_SPEED,Math.min(MAX_SPEED,measured))
        const position=y.current

        if(committed.current) return slideOut(Math.max(0,speed))
        const flick=speed>FLICK_SPEED?1:speed<-FLICK_SPEED?-1:0 // 1 = down
        const top=-reach()
        // Above the highest place the finger's speed is not the sheet's, so it springs back from rest.
        const carried=position<top?0:speed
        // Between the card and the detail: a flick decides, otherwise the nearer one. A flick down stops at the card.
        if(stretch&&position<=0) return slideIn(carried,flick?flick<0:position<top/2)
        const down=position>0&&(flick>0||(!flick&&position>CLOSE_RATIO*dialogRef.current.offsetHeight))
        if(down&&!locked){
            if(!onDismiss) return slideOut(carried)
            slideIn(0)
            return onDismiss()
        }
        slideIn(carried)
    }

    // Caught while it still has a way to go (a finished-looking spring does not swallow taps).
    const stillMoving=()=>isClosing.current||(moving.current&&Math.abs(y.current-goal.current)>4)
    const cardHandlers=cardDragHandlers({pending,dragged,locked,moving:stillMoving,grab,move:onPointerMove,up:onPointerUp})
    // For buttons of a stretch sheet.
    const stretchTo=(open)=>{
        if(!isClosing.current) slideIn(0,open)
    }

    return{dialogRef,scrimRef,closing,close,dismiss,stretchTo,cardHandlers,dragHandlers:{onPointerDown,onPointerMove,onPointerUp,onPointerCancel:onPointerUp,onLostPointerCapture:onPointerUp}}
}

import { useEffect, useRef } from "react";

import { PX_PER_MINUTE } from "../../lib/timeline";
import { TIME_STEP } from "../../lib/timeRules";

const EDGE=40 // px from the top or bottom of the axis where it starts to scroll by itself
const SPEED=5 // px per frame
const SLOP=8 // px the finger must move towards an edge before that counts, so a shaky press does not scroll

// Dragging with a finger or a mouse. `onDrag(kind, startTerm, delta, direction)` gets the term as it was when the drag began
// and the minutes dragged since then; it returns whether the term can still go further in `direction` (-1 up, 1 down). The element that takes the returned handlers needs `touch-action: none`, otherwise the
// phone scrolls the page and cancels the drag; [data-drag="start|end|move"] says what was grabbed.
export default function useAxisDrag(scrollRef,term,onDrag){
    // Refs, not state: they change on every finger move and nothing has to be drawn from them.
    const drag=useRef(null)
    const frame=useRef(0)

    const pull=(direction=0)=>{
        const {kind,term:start,startY,y,startTop}=drag.current
        const px=y-startY+scrollRef.current.scrollTop-startTop // the finger moved, or the axis scrolled under it
        return onDrag(kind,start,Math.round(px/(PX_PER_MINUTE*TIME_STEP))*TIME_STEP,direction)
    }
    // Runs once per frame while the finger rests near an edge and there is still something to scroll to.
    const scrollAtEdge=()=>{
        frame.current=0
        if(!drag.current) return
        const box=scrollRef.current
        const {top,bottom}=box.getBoundingClientRect()
        const {y,startY}=drag.current
        const direction=y<top+EDGE&&y<startY-SLOP?-1:y>bottom-EDGE&&y>startY+SLOP?1:0
        // A block stopped by an occupied time or the end of the window does not scroll away from the finger.
        if(!direction||!pull(direction)) return
        const was=box.scrollTop
        box.scrollTop+=direction*SPEED
        if(box.scrollTop===was) return
        frame.current=requestAnimationFrame(scrollAtEdge)
    }
    const stop=()=>{
        drag.current=null
        cancelAnimationFrame(frame.current)
        frame.current=0
    }
    // The screen can close in the middle of a drag (the phone's back button).
    useEffect(()=>stop,[])

    return{
        onPointerDown:(event)=>{
            const target=event.target.closest("[data-drag]")
            if(!target||drag.current||event.button!==0) return
            // Pointer capture: the moves keep coming here even when the finger leaves the element.
            event.currentTarget.setPointerCapture(event.pointerId)
            drag.current={id:event.pointerId,kind:target.dataset.drag,term,startY:event.clientY,y:event.clientY,startTop:scrollRef.current.scrollTop}
        },
        onPointerMove:(event)=>{
            if(event.pointerId!==drag.current?.id) return
            drag.current.y=event.clientY
            pull()
            if(!frame.current) frame.current=requestAnimationFrame(scrollAtEdge)
        },
        // Fires after pointerup and after pointercancel alike.
        onLostPointerCapture:stop,
    }
}

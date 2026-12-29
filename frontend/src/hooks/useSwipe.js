import { useRef, useState } from "react";

import useOwnTouchMove from "./useOwnTouchMove";

// A row of equally wide slides that we move ourselves instead of native scrolling: one swipe changes the index by at most one,
// however far or fast the finger goes (scroll-snap cannot promise that). Used by the recommended spots and the photos.
// A drag past 20% of a slide, or a quick flick, moves; past the first or last slide the row resists.
const SWIPE_RATIO=0.2
const FLICK_SPEED=0.4 // px per ms

// `count` slides; a new `resetKey` (another list) starts again at the first. `slop` is how far a finger may wander and still tap.
// `inset` is how much narrower one step is than the box the row sits in.
// Put `viewRef` and `handlers` on the box, and move the row by -current steps plus `dragX`.
export default function useSwipe({count,resetKey,slop=8,inset=0}){
    const viewRef=useRef(null)
    const touch=useRef(null)
    const suppressClick=useRef(false)
    useOwnTouchMove(viewRef,"x")

    const [index,setIndex]=useState(0)
    const [dragX,setDragX]=useState(0)
    const [dragging,setDragging]=useState(false)
    const [seenKey,setSeenKey]=useState(resetKey)
    if(seenKey!==resetKey){
        setSeenKey(resetKey)
        setIndex(0)
    }
    const last=Math.max(count-1,0)
    const current=Math.min(index,last)

    const onPointerDown=(event)=>{
        suppressClick.current=false
        if(count<2||!event.isPrimary||event.button!==0) return
        touch.current={id:event.pointerId,x:event.clientX,y:event.clientY,time:event.timeStamp,moved:false}
    }
    const onPointerMove=(event)=>{
        const start=touch.current
        if(!start||start.id!==event.pointerId) return
        const dx=event.clientX-start.x
        if(!start.moved){
            const dy=Math.abs(event.clientY-start.y)
            if(Math.max(Math.abs(dx),dy)<slop) return
            // Up or down belongs to the sheet or the page, not to us.
            if(dy>Math.abs(dx)){
                touch.current=null
                return
            }
            start.moved=true
            event.currentTarget.setPointerCapture(event.pointerId)
            setDragging(true)
        }
        const atEdge=(current===0&&dx>0)||(current===last&&dx<0)
        setDragX(atEdge?dx*0.3:dx)
    }
    // `step` is -1, 0 or 1: the result is never further than the next slide.
    const finish=(step)=>{
        touch.current=null
        setIndex(Math.min(last,Math.max(0,current+step)))
        setDragX(0)
        setDragging(false)
        // The click that follows a drag must not press what is under the finger.
        suppressClick.current=true
    }
    const onPointerUp=(event)=>{
        const start=touch.current
        if(!start||start.id!==event.pointerId) return
        if(!start.moved){
            touch.current=null
            return
        }
        const dx=event.clientX-start.x
        const speed=dx/Math.max(1,event.timeStamp-start.time)
        const far=SWIPE_RATIO*(viewRef.current.clientWidth-inset)
        finish(dx<-far||speed<-FLICK_SPEED?1:dx>far||speed>FLICK_SPEED?-1:0)
    }
    // The browser took the touch away: stay on the current slide. Only our own capture counts, not one a child gave up.
    const onPointerCancel=(event)=>{
        if(touch.current?.id===event.pointerId) finish(0)
    }
    const onClickCapture=(event)=>{
        if(!suppressClick.current||event.detail===0) return
        suppressClick.current=false
        event.preventDefault()
        event.stopPropagation()
    }

    return{viewRef,current,setIndex,dragX,dragging,handlers:{onPointerDown,onPointerMove,onPointerUp,onPointerCancel,onClickCapture}}
}

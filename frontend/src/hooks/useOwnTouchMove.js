import { useEffect } from "react";

const SLOP_PX=10 // below this a touch may still be a tap, so it is left alone

// Put it on every element we drag ourselves. A quick flick makes Chrome start a momentum scroll even where `touch-action` forbids
// scrolling: nothing moves, but the next tap anywhere is swallowed for about half a second. preventDefault() on "touchmove" tells the
// browser that the movement is ours, so no momentum starts. React's onTouchMove is passive (it may not call preventDefault), hence addEventListener.
// `axis` "x" or "y": only a movement that way is ours, the other one still scrolls. Without it every movement is ours.
export default function useOwnTouchMove(ref,axis){
    useEffect(()=>{
        const element=ref.current
        if(!element) return
        let start=null
        let ours=null // null = not decided yet; decided once per touch
        const onStart=(event)=>{
            if(event.touches.length>1) return
            start={x:event.touches[0].clientX,y:event.touches[0].clientY}
            ours=null
        }
        const onMove=(event)=>{
            if(!start) return
            if(ours===null){
                const dx=Math.abs(event.touches[0].clientX-start.x)
                const dy=Math.abs(event.touches[0].clientY-start.y)
                if(Math.max(dx,dy)<SLOP_PX) return
                ours=!axis||(axis==="x"?dx>dy:dy>=dx)
            }
            if(ours&&event.cancelable) event.preventDefault()
        }
        element.addEventListener("touchstart",onStart,{passive:true})
        element.addEventListener("touchmove",onMove,{passive:false})
        return()=>{
            element.removeEventListener("touchstart",onStart)
            element.removeEventListener("touchmove",onMove)
        }
    },[ref,axis])
}

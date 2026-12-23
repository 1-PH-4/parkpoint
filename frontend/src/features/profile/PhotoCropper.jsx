import { useRef, useState } from "react";

import useOwnTouchMove from "../../hooks/useOwnTouchMove";
import { strings } from "../../lib/strings";
import { clampCrop, cropScale, MAX_ZOOM } from "./cropMath";

const t=strings.photo

export const FRAME=240 // the circle's size in px, for drawing and for the crop math; not rem, so a larger system font cannot split them
const KEY_STEP=10
const ARROWS={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}

// A circle that shows the part of the photo to keep: drag (or arrow keys) to move, pinch or the slider to zoom.
// The parent owns `crop` and passes its setter as `onChange`, because it needs the values when saving.
export default function PhotoCropper({src,imgRef,crop,onChange}){
    const [size,setSize]=useState(null) // the photo's own size, known once it has loaded
    const frameRef=useRef(null)
    useOwnTouchMove(frameRef)
    const pointers=useRef(new Map()) // fingers (or the mouse) currently down: id -> last position

    const update=(change)=>{
        if(size) onChange((old)=>clampCrop(change(old),size.width,size.height,FRAME))
    }
    const move=(dx,dy)=>update((old)=>({...old,x:old.x+dx,y:old.y+dy}))
    // The offset grows with the zoom, so the middle of the circle stays on the same spot of the photo.
    const zoomBy=(factor)=>update((old)=>{
        const zoom=Math.min(MAX_ZOOM,Math.max(1,old.zoom*factor))
        return {zoom,x:old.x*zoom/old.zoom,y:old.y*zoom/old.zoom}
    })

    const onPointerDown=(event)=>{
        event.currentTarget.setPointerCapture(event.pointerId)
        pointers.current.set(event.pointerId,{x:event.clientX,y:event.clientY})
    }
    const onPointerMove=(event)=>{
        const last=pointers.current.get(event.pointerId)
        if(!last) return
        const next={x:event.clientX,y:event.clientY}
        const other=[...pointers.current].find(([id])=>id!==event.pointerId)?.[1]
        pointers.current.set(event.pointerId,next)
        if(other){
            // Pinch: the zoom follows the change of the distance between the two fingers.
            const before=Math.hypot(last.x-other.x,last.y-other.y)
            if(before) zoomBy(Math.hypot(next.x-other.x,next.y-other.y)/before)
        }
        move((next.x-last.x)/pointers.current.size,(next.y-last.y)/pointers.current.size)
    }
    const onPointerEnd=(event)=>pointers.current.delete(event.pointerId)

    const onKeyDown=(event)=>{
        const arrow=ARROWS[event.key]
        if(!arrow) return
        event.preventDefault()
        move(arrow[0]*KEY_STEP,arrow[1]*KEY_STEP)
    }

    const scale=size?cropScale(crop.zoom,size.width,size.height,FRAME):0

    return(
        <div className="flex w-full flex-col items-center">
            {/* touch-none: the browser must not scroll or zoom the page while a finger is on the photo. */}
            <div
                ref={frameRef}
                role="group"
                aria-label={t.cropLabel}
                tabIndex={0}
                onKeyDown={onKeyDown}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerEnd}
                onPointerCancel={onPointerEnd}
                style={{width:FRAME,height:FRAME}}
                className="relative shrink-0 cursor-grab touch-none select-none overflow-hidden rounded-full bg-surface-sunken focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
                <img
                    ref={imgRef}
                    src={src}
                    alt=""
                    draggable={false}
                    onLoad={(event)=>setSize({width:event.target.naturalWidth,height:event.target.naturalHeight})}
                    style={size?{width:size.width*scale,height:size.height*scale,transform:"translate(-50%,-50%) translate("+crop.x+"px,"+crop.y+"px)"}:{opacity:0}}
                    className="absolute top-1/2 left-1/2 max-w-none"
                />
            </div>
            <input
                type="range"
                min={1}
                max={MAX_ZOOM}
                step={0.01}
                value={crop.zoom}
                onChange={(event)=>zoomBy(Number(event.target.value)/crop.zoom)}
                aria-label={t.zoom}
                style={{width:FRAME}}
                className="mt-2 h-touch accent-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            />
        </div>
    )
}

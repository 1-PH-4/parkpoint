import { ImageRegular } from "@fluentui/react-icons";

import useSwipe from "../../hooks/useSwipe";
import { strings } from "../../lib/strings";

// The photos of one spot, moved by our own swipe (hooks/useSwipe): one swipe is at most one photo.
function Row({spot,height,dots}){
    const {photos}=spot
    const {viewRef,current,setIndex,dragX,dragging,handlers}=useSwipe({count:photos.length,resetKey:photos.join("|")})

    const onKeyDown=(event)=>{
        const step=event.key==="ArrowRight"?1:event.key==="ArrowLeft"?-1:0
        if(!step) return
        event.preventDefault()
        setIndex(Math.min(photos.length-1,Math.max(0,current+step)))
    }

    return(
        <div className="relative">
            {/* touch-pan-y: a vertical drag still scrolls the page; inside the spot sheet (touch-none) it moves the sheet. */}
            <div
                ref={viewRef}
                {...handlers}
                tabIndex={photos.length>1?0:undefined}
                onKeyDown={onKeyDown}
                className={"touch-pan-y select-none overflow-x-clip focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink "+height}
            >
                <div
                    // The one inline style: the place changes while the finger moves.
                    style={{transform:"translateX(calc("+-current*100+"% + "+dragX+"px))"}}
                    className={"flex h-full "+(dragging?"":"motion-safe:transition-transform motion-safe:duration-200")}
                >
                    {photos.map((url,i)=>(
                        <img key={url} src={url} draggable={false} alt={spot.name+", "+strings.spotDetail.photoOf+" "+(i+1)+" / "+photos.length} className="size-full shrink-0 object-cover"/>
                    ))}
                </div>
            </div>
            {photos.length>1&&(
                <div aria-hidden="true" className={"pointer-events-none absolute inset-x-0 flex justify-center gap-1.5 "+dots}>
                    {photos.map((url,i)=>(
                        <span key={url} className={"h-1.5 rounded-full "+(i===current?"w-4.5 bg-on-ink":"w-1.5 bg-handle-on-photo")}/>
                    ))}
                </div>
            )}
        </div>
    )
}

// Detail photos (mockup 2a): full width, one photo at a time, `height` (a class) high, with the dots placed by `dots`.
// The fade, the name and the save button are drawn by the caller. A spot without photos shows the grey placeholder.
export default function PhotoSwiper({spot,height="h-62.5",dots="top-4"}){
    if(spot.photos.length===0){
        return(
            <div className={"flex items-center justify-center bg-surface-sunken "+height}>
                <ImageRegular fontSize={32} aria-hidden="true" className="text-border-strong"/>
            </div>
        )
    }
    return <Row spot={spot} height={height} dots={dots}/>
}

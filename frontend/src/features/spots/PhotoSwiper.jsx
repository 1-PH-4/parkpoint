import { useState } from "react";
import { ImageRegular } from "@fluentui/react-icons";

import { strings } from "../../lib/strings";

// Detail photos (mockup 2a): full width, 250px high, one photo per screen width with native snap scrolling.
// The dots sit at the top centre (the active one is a longer pill); the fade, the name and the save button are drawn by the caller.
// A spot without photos shows the grey placeholder. `height` (a class) replaces the 250px of the detail, for a smaller hero (Upraviť miesto).
// Only horizontal scrolling is taken by the swiper, so a vertical drag on it still scrolls the page.
export default function PhotoSwiper({spot,height="h-62.5"}){
    const [index,setIndex]=useState(0)
    const {photos}=spot

    if(photos.length===0){
        return(
            <div className={"flex items-center justify-center bg-surface-sunken "+height}>
                <ImageRegular fontSize={32} aria-hidden="true" className="text-border-strong"/>
            </div>
        )
    }

    return(
        <div className="relative">
            <div
                onScroll={(event)=>setIndex(Math.round(event.currentTarget.scrollLeft/event.currentTarget.clientWidth))}
                className={"flex snap-x snap-mandatory overflow-x-auto scrollbar-none "+height}
            >
                {photos.map((url,i)=>(
                    <img key={url} src={url} alt={spot.name+", "+strings.spotDetail.photoOf+" "+(i+1)+" / "+photos.length} className="size-full shrink-0 snap-center object-cover"/>
                ))}
            </div>
            {photos.length>1&&(
                <div aria-hidden="true" className="absolute inset-x-0 top-4 flex justify-center gap-1.5">
                    {photos.map((url,i)=>(
                        <span key={url} className={"h-1.5 rounded-full "+(i===index?"w-4.5 bg-on-ink":"w-1.5 bg-handle-on-photo")}/>
                    ))}
                </div>
            )}
        </div>
    )
}

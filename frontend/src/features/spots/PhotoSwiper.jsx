import { useState } from "react";
import { ImageRegular } from "@fluentui/react-icons";

// Detail photos (design.md, Spot detail): 260px high, one photo per screen width, native snap scrolling,
// and a dots indicator when there is more than one. A spot without photos shows the grey placeholder.
export default function PhotoSwiper({spot}){
    const [index,setIndex]=useState(0)
    const {photos}=spot

    if(photos.length===0){
        return(
            <div className="flex h-65 items-center justify-center rounded-md bg-surface-sunken">
                <ImageRegular fontSize={32} aria-hidden="true" className="text-border-strong"/>
            </div>
        )
    }

    return(
        <div className="relative">
            <div
                onScroll={(event)=>setIndex(Math.round(event.currentTarget.scrollLeft/event.currentTarget.clientWidth))}
                className="flex h-65 snap-x snap-mandatory overflow-x-auto rounded-md scrollbar-none"
            >
                {photos.map((url)=>(
                    <img key={url} src={url} alt={spot.name} className="size-full shrink-0 snap-center object-cover"/>
                ))}
            </div>
            {photos.length>1&&(
                <div aria-hidden="true" className="absolute inset-x-0 bottom-3 flex justify-center">
                    <div className="flex h-5 items-center gap-1 rounded-full bg-surface px-2 shadow-card">
                        {photos.map((url,i)=>(
                            <span key={url} className={"size-1.5 rounded-full "+(i===index?"bg-ink":"bg-border-strong")}/>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}

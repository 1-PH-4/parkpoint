import { useLayoutEffect, useRef } from "react";
import { Image } from "@phosphor-icons/react";

import { formatDistance } from "../../lib/distance";
import { formatPrice } from "../../lib/formatPrice";
import { strings } from "../../lib/strings";

const card="flex w-full items-center gap-3 rounded-lg border border-border bg-surface p-3 text-left shadow-card";

// One photo rule for every spot card: the real image if there is one, otherwise the grey block with an Image glyph.
export function SpotPhoto({spot,className,iconSize}){
    const url=spot.photos?.[0]
    return(
        <div className={"flex shrink-0 items-center justify-center overflow-hidden bg-surface-sunken "+className}>
            {url
                ?<img src={url} alt={spot.name} className="size-full object-cover"/>
                :<Image size={iconSize} weight="bold" aria-hidden="true" className="text-border-strong"/>}
        </div>
    )
}

// Nearest in the middle, the next ones alternate outwards: ...6, 4, 2, [1], 3, 5, ...
function centreOut(items){
    const left=items.filter((_,i)=>i%2===1).reverse()
    const right=items.filter((_,i)=>i>0&&i%2===0)
    return items.length?[...left,items[0],...right]:[]
}

// status: ready | loading | denied | unavailable. `items` is [{spot,distance}], sorted nearest first and cut to 9.
export default function RecommendedSpots({status,items,onSelect}){
    const listRef=useRef(null)
    const nearestRef=useRef(null)
    const nearestId=items[0]?.spot.id
    const ordered=centreOut(items)

    // Centre the nearest card when the row appears: scrollLeft = card offset minus the free space on one side.
    useLayoutEffect(()=>{
        const list=listRef.current
        const card=nearestRef.current
        if(!list||!card) return
        list.scrollLeft=card.offsetLeft-(list.clientWidth-card.offsetWidth)/2
    },[status,nearestId])

    return(
        <ul ref={listRef} aria-label={strings.map.recommended} className="pointer-events-auto flex snap-x snap-mandatory gap-2 overflow-x-auto px-6 scrollbar-none">
            {status==="ready"&&ordered.map(({spot,distance})=>(
                <li key={spot.id} ref={spot.id===nearestId?nearestRef:null} className="w-full shrink-0 snap-center">
                    <button type="button" onClick={()=>onSelect(spot.id)} className={card+" active:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"}>
                        <SpotPhoto spot={spot} className="h-18 w-24 rounded-sm" iconSize={24}/>
                        <span className="flex min-w-0 flex-1 flex-col">
                            <span className="truncate text-heading">{spot.name}</span>
                            <span className="text-body-sm text-ink-muted">{formatDistance(distance)}</span>
                            <span>
                                <span className="text-num-md">{formatPrice(spot.price)}</span>
                                <span className="text-body-sm text-ink-muted"> {strings.common.perHour}</span>
                            </span>
                        </span>
                    </button>
                </li>
            ))}
            {status==="loading"&&(
                <li className="w-full shrink-0 snap-center">
                    <div aria-hidden="true" className="h-24 w-full rounded-lg bg-border motion-safe:animate-skeleton"/>
                </li>
            )}
            {(status==="denied"||status==="unavailable")&&(
                <li className="w-full shrink-0 snap-center">
                    <p className={card+" min-h-24 text-body-sm text-ink-muted"}>{strings.map.recommendedUnavailable}</p>
                </li>
            )}
        </ul>
    )
}

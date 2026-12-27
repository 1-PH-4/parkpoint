import { useState } from "react";
import { CheckmarkRegular, ChevronDownRegular, VehicleCarProfileRegular } from "@fluentui/react-icons";

import { cardGradientClass } from "../../lib/cardGradient";
import { strings } from "../../lib/strings";

const t=strings.booking
const CARD=84 // card height, px (h-21); sizes and motion as on Prehľad (features/owner/UpcomingStack)
const GAP=8 // gap between expanded cards
const PEEK=10 // how much of each card behind shows when the stack is collapsed
const PEEKED=2 // at most this many cards show behind the top one

function VehicleCard({vehicle,style,expanded,selected,onClick}){
    return(
        // The outer box moves in the stack and the button inside reacts to the press: each has its own transition.
        <div style={style} className="absolute inset-x-0 origin-bottom motion-safe:transition motion-safe:duration-300 motion-safe:ease-out">
            <button
                type="button"
                aria-pressed={expanded?selected:undefined}
                tabIndex={expanded?0:-1}
                onClick={onClick}
                className={"press relative flex h-21 w-full items-stretch gap-3.5 overflow-hidden rounded-lg bg-surface pr-4 text-left shadow-card border "+(expanded&&selected?"border-border-selected":"border-border")}
            >
                {vehicle.photo
                    ?<img src={vehicle.photo} alt="" className="w-30 flex-none object-cover"/>
                    // A vehicle without a photo has the colour stored with it and a car icon.
                    :<span className={"flex w-30 flex-none items-center justify-center text-on-ink "+cardGradientClass(vehicle.card_gradient)}><VehicleCarProfileRegular fontSize={32} aria-hidden="true"/></span>}
                <span className="flex min-w-0 flex-1 flex-col items-start justify-center gap-1">
                    <span className="text-subhead font-bold">{vehicle.name}</span>
                    <span className="flex items-center gap-2 text-label-sm">
                        <span className="font-bold tracking-wide whitespace-nowrap">{vehicle.plate}</span>
                        <span className="text-ink-muted">{vehicle.color}</span>
                    </span>
                </span>
                {/* The selected edge is 2px: the card's own 1px border plus this one inside it, so nothing shifts by a pixel. */}
                {expanded&&selected&&<span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-lg border border-border-selected"/>}
                {/* Always in the layout (only its opacity changes), so choosing a vehicle moves nothing. */}
                <CheckmarkRegular fontSize={20} aria-hidden="true" className={"my-auto shrink-0 motion-safe:transition-opacity motion-safe:duration-200 "+(expanded&&selected?"opacity-100":"opacity-0")}/>
            </button>
        </div>
    )
}

// The vehicle choice (mockup 2a): a collapsed stack with a chevron (the chosen vehicle on top); it opens to one card per
// vehicle, and a tap on a card only marks it as chosen (2px edge and a check): the stack stays open. One vehicle is one card.
export default function VehicleStack({vehicles,selected,onChoose}){
    const [expanded,setExpanded]=useState(false)
    const n=vehicles.length
    // Collapsed: the chosen vehicle is on top. Open: the list order, so cards do not jump when one is chosen.
    const placeOf=(vehicle)=>expanded?vehicles.indexOf(vehicle):vehicle.id===selected.id?0:vehicles.filter((v)=>v.id!==selected.id).indexOf(vehicle)+1
    const height=expanded?n*CARD+(n-1)*GAP:CARD+Math.min(n-1,PEEKED)*PEEK

    return(
        <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
                <h2 className="text-heading">{t.vehicle}</h2>
                {n>1&&(
                    <button
                        type="button"
                        aria-expanded={expanded}
                        aria-label={expanded?t.collapse:t.expand}
                        onClick={()=>setExpanded(!expanded)}
                        className="press -m-1.5 flex size-touch items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                    >
                        <span className="flex size-8 items-center justify-center rounded-full bg-surface-button">
                            <ChevronDownRegular fontSize={18} aria-hidden="true" className={"motion-safe:transition-transform motion-safe:duration-300 "+(expanded?"rotate-180":"")}/>
                        </span>
                    </button>
                )}
            </div>
            {/* isolate: the z-indexes of the stack stay inside it, so it never covers the date window above it. */}
            <div className="press-card isolate">
                <div className="relative motion-safe:transition-all motion-safe:duration-300 motion-safe:ease-out" style={{height}}>
                    {vehicles.map((vehicle)=>{
                        const i=placeOf(vehicle)
                        const behind=Math.min(i,PEEKED)
                        return(
                        <VehicleCard
                            key={vehicle.id}
                            vehicle={vehicle}
                            expanded={expanded||n===1}
                            selected={vehicle.id===selected.id}
                            style={{
                                top:0,
                                zIndex:n-i,
                                opacity:expanded||i<=PEEKED?1:0,
                                transform:expanded?"translateY("+i*(CARD+GAP)+"px)":"translateY("+behind*PEEK+"px) scale("+(1-0.05*behind)+")",
                            }}
                            onClick={()=>onChoose(vehicle.id)}
                        />
                        )
                    })}
                    {!expanded&&n>1&&(
                        <button data-card-tap type="button" aria-label={t.expand} onClick={()=>setExpanded(true)} className="absolute inset-0 z-50 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"/>
                    )}
                </div>
            </div>
        </section>
    )
}

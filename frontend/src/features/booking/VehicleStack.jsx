import { useState } from "react";
import { CheckmarkRegular, ChevronDownRegular } from "@fluentui/react-icons";

import CarIcon from "../../components/CarIcon";
import { cardGradientClass } from "../../lib/cardGradient";
import { strings } from "../../lib/strings";

const t=strings.booking
const CARD=92 // card height, px
const GAP=10 // gap between expanded cards
const PEEK=10 // how much of each card behind shows when the stack is collapsed

function VehicleCard({vehicle,style,expanded,selected,onClick}){
    return(
        <button
            type="button"
            aria-pressed={expanded?selected:undefined}
            tabIndex={expanded?0:-1}
            onClick={onClick}
            // The one inline style: position and scale depend on the card's place in the stack.
            style={style}
            className={"absolute inset-x-0 flex h-23 origin-bottom items-stretch gap-3.5 overflow-hidden rounded-lg bg-surface pr-4 text-left shadow-map "+"border-2 "+(expanded&&selected?"border-border-selected":"border-border")+" motion-safe:transition motion-safe:duration-300 motion-safe:ease-out"}
        >
            {vehicle.photo
                ?<img src={vehicle.photo} alt="" className="w-30 flex-none object-cover"/>
                // A vehicle without a photo has the colour stored with it and a car icon.
                :<span className={"flex w-30 flex-none items-center justify-center text-on-ink "+cardGradientClass(vehicle.card_gradient)}><CarIcon size={32} aria-hidden="true"/></span>}
            <span className="flex min-w-0 flex-1 flex-col items-start justify-center gap-1">
                <span className="text-subhead font-bold">{vehicle.name}</span>
                <span className="flex items-center gap-2 text-label-sm">
                    <span className="font-bold tracking-wide whitespace-nowrap">{vehicle.plate}</span>
                    <span className="text-ink-muted">{vehicle.color}</span>
                </span>
            </span>
            {/* Always in the layout (only its opacity changes), so choosing a vehicle moves nothing. */}
            <CheckmarkRegular fontSize={20} aria-hidden="true" className={"my-auto shrink-0 motion-safe:transition-opacity motion-safe:duration-200 "+(expanded&&selected?"opacity-100":"opacity-0")}/>
        </button>
    )
}

// The vehicle choice (mockup 2b): a collapsed stack with a chevron (the chosen vehicle on top); it opens to one card per
// vehicle, and a tap on a card only marks it as chosen (2px edge and a check): the stack stays open. One vehicle is one card.
export default function VehicleStack({vehicles,selected,onChoose}){
    const [expanded,setExpanded]=useState(false)
    const n=vehicles.length
    // Collapsed: the chosen vehicle is on top. Open: the list order, so cards do not jump when one is chosen.
    const placeOf=(vehicle)=>expanded?vehicles.indexOf(vehicle):vehicle.id===selected.id?0:vehicles.filter((v)=>v.id!==selected.id).indexOf(vehicle)+1
    const height=expanded?n*CARD+(n-1)*GAP:CARD+(n-1)*PEEK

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
                        className="flex size-9 items-center justify-center rounded-full bg-surface-sunken focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                    >
                        <ChevronDownRegular fontSize={18} aria-hidden="true" className={"motion-safe:transition-transform motion-safe:duration-300 "+(expanded?"rotate-180":"")}/>
                    </button>
                )}
            </div>
            <div className="relative" style={{height}}>
                {vehicles.map((vehicle)=>{
                    const i=placeOf(vehicle)
                    return(
                    <VehicleCard
                        key={vehicle.id}
                        vehicle={vehicle}
                        expanded={expanded||n===1}
                        selected={vehicle.id===selected.id}
                        style={{
                            top:0,
                            zIndex:n-i,
                            transform:expanded?"translateY("+i*(CARD+GAP)+"px)":"translateY("+i*PEEK+"px) scale("+(1-0.05*i)+")",
                        }}
                        onClick={()=>onChoose(vehicle.id)}
                    />
                    )
                })}
                {!expanded&&n>1&&(
                    <button type="button" aria-label={t.expand} onClick={()=>setExpanded(true)} className="absolute inset-0 z-10 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"/>
                )}
            </div>
        </section>
    )
}

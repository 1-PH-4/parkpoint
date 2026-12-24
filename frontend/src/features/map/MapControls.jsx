import { ChevronDownRegular, ChevronLeftRegular, ChevronRightRegular } from "@fluentui/react-icons";
import { Stack } from "@phosphor-icons/react";

import { strings } from "../../lib/strings";
import MapAttribution from "./MapAttribution";

const base="press pointer-events-auto flex items-center justify-center border shadow-map focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
const off="border-border bg-surface text-ink active:bg-surface-muted";
const on="border-transparent bg-accent text-on-accent";

// The pills under the search field: 38px high, the invisible ::before grows the tap area to 44px without moving anything.
const pill=" relative h-9.5 rounded-full px-3 text-caption before:absolute before:inset-x-0 before:-inset-y-0.75 before:content-[''] ";

// Turns the prediction layer on and off.
// SpotMap places it in the floating column under the search pill, so it follows the safe area.
export function PredictionPill({active,onToggle}){
    return(
        <button type="button" aria-pressed={active} onClick={onToggle} className={base+pill+(active?on:off)}>
            {strings.map.prediction}
        </button>
    )
}

function HourButton({label,icon:Icon,disabled,onClick}){
    return(
        <button type="button" aria-label={label} disabled={disabled} onClick={onClick} className={base+pill+"w-9.5 disabled:text-ink-subtle "+off}>
            <Icon fontSize={16} aria-hidden="true" className="shrink-0"/>
        </button>
    )
}

// Shows the time the prediction is for ("dnes 09:11") and opens the sheet that changes it.
// The arrows beside it move by an hour, so one can watch how the city fills up. Without `onEarlier` the left one is disabled.
export function PredictionTimePill({time,onOpen,onEarlier,onLater}){
    return(
        <div className="flex gap-1.5">
        <HourButton label={strings.map.predictionEarlier} icon={ChevronLeftRegular} disabled={!onEarlier} onClick={onEarlier}/>
        <button
            type="button"
            aria-label={strings.map.predictionTime+": "+time}
            aria-haspopup="dialog"
            onClick={(event)=>{event.currentTarget.focus();onOpen()}}
            className={base+pill+"gap-1 "+off}
        >
            {time}
            <ChevronDownRegular fontSize={16} aria-hidden="true"/>
        </button>
        <HourButton label={strings.map.predictionLater} icon={ChevronRightRegular} onClick={onLater}/>
        </div>
    )
}

// One line above the recommended-spots row (`children`): info button + attribution text on the left, locate button on the right.
// The line is always 44px high and the row sits 12px (bottom-3) above the bottom of the map, so nothing moves when the text hides.
// The text is squeezed between the two buttons, so it can never go under the locate button.
// With `onMapType` the map type button floats 8px above the locate button. It is positioned outside the flow, so nothing else moves
// and the map beside it still takes taps.
// `legend` (the prediction layer) goes under the locate button. The row then ends at the bottom of the legend, so the info button is
// down in the left corner and not alone in the middle of the map.
export default function MapControls({onLocate,locating,onMapType,map,ready,legend,children}){
    return(
        <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex flex-col gap-2">
            <div className={"flex pl-1 pr-3 "+(legend?"items-end":"items-center")}>
            <div className={"flex min-w-0 "+(legend?"items-end":"items-center")}>
                <MapAttribution map={map} ready={ready}/>
            </div>
            <div className="ml-auto flex shrink-0 flex-col items-end gap-2">
            <div className="relative">
            {onMapType&&(
                <button
                    type="button"
                    aria-label={strings.map.type}
                    aria-haspopup="dialog"
                    // Some browsers do not focus a tapped button; the sheet gives the focus back to whatever had it.
                    onClick={(event)=>{event.currentTarget.focus();onMapType()}}
                    className={base+" absolute right-0 bottom-full mb-2 size-touch rounded-md "+off}
                >
                    <Stack size={20} weight="bold" aria-hidden="true"/>
                </button>
            )}
            <button
                type="button"
                onClick={onLocate}
                disabled={locating}
                aria-busy={locating}
                aria-label={strings.map.locate}
                className={base+" size-touch rounded-md "+off}
            >
                {/* Drawn glyph (the one icon not from the icon libraries, design.md): echoes the user dot. */}
                <span aria-hidden="true" className="flex size-7 items-center justify-center rounded-full bg-surface-sunken">
                    <span aria-hidden="true" className="size-2.5 rounded-full bg-ink outline-2 outline-surface"/>
                </span>
            </button>
            </div>
            {legend}
            </div>
            </div>
            {children}
        </div>
    )
}

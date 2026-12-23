import { Stack } from "@phosphor-icons/react";

import { strings } from "../../lib/strings";
import MapAttribution from "./MapAttribution";

const base="press pointer-events-auto flex items-center justify-center border shadow-map focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
const off="border-border bg-surface text-ink active:bg-surface-muted";
const on="border-transparent bg-accent text-on-accent";

// The Predikcia pill is inert until the prediction layer exists; `active` already has both looks.
// The invisible ::before grows the tap area from 38px to 44px without moving anything.
// SpotMap places it in the floating column under the search pill, so it follows the safe area.
export function PredictionPill({active=false}){
    return(
        <button type="button" aria-pressed={active} className={base+" relative h-9.5 rounded-full px-3 text-caption before:absolute before:inset-x-0 before:-inset-y-0.75 before:content-[''] "+(active?on:off)}>
            {strings.map.prediction}
        </button>
    )
}

// One line above the recommended-spots row (`children`): info button + attribution text on the left, locate button on the right.
// The line is always 44px high and the row sits 12px (bottom-3) above the bottom of the map, so nothing moves when the text hides.
// The text is squeezed between the two buttons, so it can never go under the locate button.
// With `onMapType` the map type button floats 8px above the locate button. It is positioned outside the flow, so nothing else moves
// and the map beside it still takes taps.
export default function MapControls({onLocate,locating,onMapType,map,ready,children}){
    return(
        <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex flex-col gap-2">
            <div className="flex items-center pl-1 pr-3">
            <MapAttribution map={map} ready={ready}/>
            <div className="relative ml-auto shrink-0">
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
            </div>
            {children}
        </div>
    )
}

import { ChevronDownRegular, ChevronLeftRegular, ChevronRightRegular, Layer24Regular, MyLocation24Regular } from "@fluentui/react-icons";

import { strings } from "../../lib/strings";
import MapAttribution from "./MapAttribution";

const base="press pointer-events-auto flex items-center justify-center border shadow-map focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
const off="border-border bg-surface text-ink active:bg-surface-muted";
// One half of the white capsule at the bottom right.
const capsuleButton="press flex size-11 items-center rounded-full justify-center text-ink active:bg-surface-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink";

// The prediction time pills: 38px high, the invisible ::before grows the tap area to 44px without moving anything.
const pill=" relative h-9.5 rounded-full px-3 text-caption before:absolute before:inset-x-0 before:-inset-y-0.75 before:content-[''] ";

// Turns the prediction layer on and off. 38px high; like the time pills, its ::before makes the tap area 44px.
// SpotMap places it in the floating column under the search pill, so it follows the safe area.
export function PredictionPill({active,onToggle}){
    return(
        <button
            type="button"
            aria-pressed={active}
            onClick={onToggle}
            // Black when on: the one exception to "active is orange" (design.md, Predikcia pill).
            className={"press pointer-events-auto relative flex h-9.5 items-center gap-1.75 rounded-full pr-3.5 pl-3 text-label shadow-float-pill before:absolute before:inset-x-0 before:-inset-y-0.75 before:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink "+(active?"bg-ink text-on-ink":"bg-surface text-ink active:bg-surface-muted")}
        >
            {/* Drawn glyph: four bars. */}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <path d="M4 19V13M9.33 19V8M14.66 19V11M20 19V5"/>
            </svg>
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

// One line above the recommended-spots row (`children`): info button + attribution text on the left, the capsule on the right.
// The line is always 44px high and the row sits 12px (bottom-3) above the bottom of the map, so nothing moves when the text hides.
// The text is squeezed between the two, so it can never go under the capsule.
// The capsule holds the map type button (with `onMapType`) above the locate button. It grows upwards out of the line,
// so the map beside it still takes taps.
// `legend` (the prediction layer) goes under the capsule. The row then ends at the bottom of the legend, so the info button is
// down in the left corner and not alone in the middle of the map.
export default function MapControls({onLocate,locating,onMapType,map,ready,legend,children}){
    return(
        <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex flex-col gap-2">
            <div className={"flex pl-1 pr-3.75 "+(legend?"items-end":"items-center")}>
            <div className={"flex min-w-0 "+(legend?"items-end":"items-center")}>
                <MapAttribution map={map} ready={ready}/>
            </div>
            <div className="ml-auto flex shrink-0 flex-col items-end gap-2">
            <div className="relative h-touch w-11">
            <div className="pointer-events-auto absolute right-0 bottom-0 flex w-11 flex-col overflow-hidden rounded-full bg-surface shadow-float">
            {onMapType&&(
                <>
                <button
                    type="button"
                    aria-label={strings.map.type}
                    aria-haspopup="dialog"
                    // Some browsers do not focus a tapped button; the sheet gives the focus back to whatever had it.
                    onClick={(event)=>{event.currentTarget.focus();onMapType()}}
                    className={capsuleButton}
                >
                    <Layer24Regular aria-hidden="true" className="stroke-icon-fine"/>
                </button>
                <span aria-hidden="true" className="mx-2.5 h-px bg-map-divider"/>
                </>
            )}
            <button
                type="button"
                onClick={onLocate}
                disabled={locating}
                aria-busy={locating}
                aria-label={strings.map.locate}
                className={capsuleButton}
            >
                <MyLocation24Regular aria-hidden="true" className="stroke-icon-fine"/>
            </button>
            </div>
            </div>
            {legend}
            </div>
            </div>
            {children}
        </div>
    )
}

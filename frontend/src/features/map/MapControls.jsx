import { ChevronDownRegular, ChevronLeftRegular, ChevronRightRegular, Layer24Regular, MyLocation24Regular } from "@fluentui/react-icons";

import { strings } from "../../lib/strings";
import MapAttribution from "./MapAttribution";

const base="press pointer-events-auto flex items-center justify-center border shadow-map focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
const off="border-border bg-surface text-ink active:bg-surface-active";
// The white buttons that float over the map on their own.
const floating="press pointer-events-auto flex shrink-0 items-center justify-center bg-surface text-ink active:bg-surface-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ";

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
            className={"press pointer-events-auto relative flex h-9.5 items-center gap-1.75 rounded-full pr-3.5 pl-3 text-label shadow-map-button before:absolute before:inset-x-0 before:-inset-y-0.75 before:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink "+(active?"bg-predict-on text-on-ink":"bg-surface text-ink active:bg-surface-active")}
        >
            {/* Drawn glyph: four bars. */}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <path d="M4 19V13M9.33 19V8M14.66 19V11M20 19V5"/>
            </svg>
            {strings.map.prediction}
        </button>
    )
}

// 38px like the Predikcia pill beside it, with the same invisible ::before for a 44px tap area.
export function MapTypeButton({onClick}){
    return(
        <button
            type="button"
            aria-label={strings.map.type}
            aria-haspopup="dialog"
            // Some browsers do not focus a tapped button; the sheet gives the focus back to whatever had it.
            onClick={(event)=>{event.currentTarget.focus();onClick()}}
            className={floating+"relative ml-auto size-9.5 rounded-full shadow-map-button before:absolute before:-inset-0.75 before:content-['']"}
        >
            <Layer24Regular fontSize={20} aria-hidden="true" className="stroke-icon-fine"/>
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

// One line above the recommended-spots row (`children`): info button + attribution text on the left, the locate button on the right.
// The line is always as high as the locate button (48px), so nothing moves when the text hides.
// The text is squeezed between the two, so it can never go under the button.
// `legend` (the prediction layer) goes under the locate button. The row then ends at the bottom of the legend, so the info button is
// down in the left corner and not alone in the middle of the map.
export default function MapControls({onLocate,locating,map,ready,legend,children}){
    return(
        <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex flex-col gap-2">
            <div className={"flex pl-1 pr-3 "+(legend?"items-end":"items-center")}>
            <div className={"flex min-w-0 "+(legend?"items-end":"items-center")}>
                <MapAttribution map={map} ready={ready}/>
            </div>
            <div className="ml-auto flex shrink-0 flex-col items-end gap-2">
            <button
                type="button"
                onClick={onLocate}
                disabled={locating}
                aria-busy={locating}
                aria-label={strings.map.locate}
                className={floating+"size-12 rounded-md shadow-locate"}
            >
                <MyLocation24Regular aria-hidden="true" className="stroke-icon-fine"/>
            </button>
            {legend}
            </div>
            </div>
            {children}
        </div>
    )
}

import { Crosshair } from "@phosphor-icons/react";

import { strings } from "../../lib/strings";

const base="pointer-events-auto flex h-touch items-center justify-center shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
const off="border border-border-control bg-surface text-ink active:bg-surface-muted";
const on="bg-accent text-on-accent";

// The Predikcia pill is inert until the prediction layer exists; `active` already has both looks.
export default function MapControls({onLocate,locating,active=false}){
    return(
        <div className="pointer-events-none absolute inset-x-gutter top-3 z-10 flex items-start justify-between">
            <button type="button" aria-pressed={active} className={base+" rounded-full px-4 text-label "+(active?on:off)}>
                {strings.map.prediction}
            </button>
            <button
                type="button"
                onClick={onLocate}
                disabled={locating}
                aria-busy={locating}
                aria-label={strings.map.locate}
                className={base+" w-touch rounded-md "+off}
            >
                <Crosshair size={20} weight="bold" aria-hidden="true"/>
            </button>
        </div>
    )
}

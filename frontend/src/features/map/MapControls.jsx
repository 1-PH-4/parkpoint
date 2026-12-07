import { strings } from "../../lib/strings";

const base="pointer-events-auto flex h-touch items-center justify-center shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
const off="border border-border-control bg-surface text-ink active:bg-surface-muted";
const on="bg-accent text-on-accent";

// The Predikcia pill is inert until the prediction layer exists; `active` already has both looks.
// `children` is the recommended-spots row, which sits 12px under the locate button.
export default function MapControls({onLocate,locating,active=false,children}){
    return(
        <>
            <div className="pointer-events-none absolute inset-x-gutter top-3 z-10 flex items-start">
                <button type="button" aria-pressed={active} className={base+" rounded-full px-4 text-label "+(active?on:off)}>
                    {strings.map.prediction}
                </button>
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-7 z-10 flex flex-col gap-3">
                <button
                    type="button"
                    onClick={onLocate}
                    disabled={locating}
                    aria-busy={locating}
                    aria-label={strings.map.locate}
                    className={base+" mr-gutter w-touch self-end rounded-md "+off}
                >
                    {/* Drawn glyph (the one non-Phosphor icon, design.md): echoes the user dot. */}
                    <span aria-hidden="true" className="flex size-7 items-center justify-center rounded-full bg-surface-sunken">
                        <span aria-hidden="true" className="size-2.5 rounded-full bg-ink outline-2 outline-surface"/>
                    </span>
                </button>
                {children}
            </div>
        </>
    )
}

import { ArrowClockwiseRegular, ErrorCircleRegular } from "@fluentui/react-icons";

import { strings } from "../../lib/strings";

// Error card in the place of the recommended-spot row (design.md, Recommended spot). Same size and padding
// as a nearest-spot card, so the map controls above it do not move.
export default function RecommendedError({onRetry}){
    return(
        <div className="pointer-events-auto px-4.5 motion-safe:animate-row-in">
            <div role="alert" className="flex h-27.5 w-full items-center gap-3 overflow-hidden rounded-lg border border-border bg-surface pr-3 shadow-map">
                <div className="flex w-28 shrink-0 items-center justify-center self-stretch bg-surface-muted">
                    <ErrorCircleRegular fontSize={32} aria-hidden="true" className="text-border-strong"/>
                </div>
                <div className="flex min-w-0 flex-1 flex-col items-start">
                    <p className="text-heading">{strings.map.recommendedError}</p>
                    <button
                        type="button"
                        onClick={onRetry}
                        className="press rounded-full active:bg-surface-muted flex min-h-touch items-center gap-1.5 text-label text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                    >
                        <ArrowClockwiseRegular fontSize={18} aria-hidden="true"/>
                        {strings.common.retry}
                    </button>
                </div>
            </div>
        </div>
    )
}

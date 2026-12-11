import { DismissRegular, OptionsRegular, SearchRegular } from "@fluentui/react-icons";

import { strings } from "../../lib/strings";

// The floating search pill over the map (design.md, Map, Header). There is no white header on Mapa.
// Search and filter are one pill: the filter button sits inside it, without an edge of its own.
// The search button has no focus outline: closing the search screen returns focus here and the ring looked like a bug.
// Fluent has no bold weight, so both icons get a 1px outline of their own colour (stroke-1) to look heavier.
// `placeName` is the address the user picked; without it the pill shows the default prompt.
export default function MapHeader({placeName,onClearPlace,onOpenSearch,onOpenFilters,searchRef}){
    return(
        <div className="pointer-events-auto flex h-12.5 w-full items-center rounded-full border border-border bg-surface pr-1 shadow-map">
            <button
                ref={searchRef}
                type="button"
                onClick={onOpenSearch}
                className={"flex h-full min-w-0 flex-1 items-center gap-2 rounded-full pl-4 text-left text-body outline-none "+(placeName?"text-ink":"text-ink-muted")}
            >
                <SearchRegular fontSize={20} aria-hidden="true" className="shrink-0 stroke-current stroke-1 text-ink-muted"/>
                <span className="truncate">{placeName??strings.map.headerPlaceholder}</span>
            </button>
            {placeName&&(
                <button
                    type="button"
                    onClick={onClearPlace}
                    aria-label={strings.map.clearSearch}
                    className="flex h-10 w-touch shrink-0 items-center justify-center rounded-full active:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                    <DismissRegular fontSize={20} aria-hidden="true"/>
                </button>
            )}
            <button
                type="button"
                onClick={onOpenFilters}
                aria-label={strings.map.filters}
                aria-haspopup="dialog"
                className="flex h-10 w-touch shrink-0 items-center justify-center rounded-full active:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
                <OptionsRegular fontSize={20} aria-hidden="true" className="stroke-current stroke-1"/>
            </button>
        </div>
    )
}

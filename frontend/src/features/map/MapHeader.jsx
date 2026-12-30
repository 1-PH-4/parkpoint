import { SearchRegular } from "@fluentui/react-icons";

import { APP_NOW } from "../../api/clock";
import { dayDiff, formatShortDate } from "../../lib/formatDate";
import { strings } from "../../lib/strings";

// "Dnes · 12:00 – 14:00" or "28. 12. · 12:00 – 14:00" for the applied filter. After an address there is no dot between day and time.
function filterText({date,from,to},dot=" · "){
    const iso=date+"T12:00:00Z"
    const day=dayDiff(iso,APP_NOW)===0?strings.filters.today:formatShortDate(iso)
    return day+dot+from+" – "+to
}

// The floating search pill over the map (design.md, Map, Header). There is no white header on Mapa.
// Search and filter are one pill of two buttons with a thin divider between them. An applied filter turns the filter icon orange
// and changes the button's name; it never gets a dot.
// The search button has no focus outline: closing the search screen returns focus here and the ring looked like a bug.
// `filter` is the applied filter or null. The pill has one line: a chosen address stands in front of the term.
export default function MapHeader({placeName,filter,onOpenSearch,onOpenFilters,searchRef}){
    // Grey for the default text, near black for an address or a term.
    const textColor=placeName||filter?"text-ink-search":"text-ink-search-hint"
    return(
        <div className="pointer-events-auto flex h-12.5 w-full items-center rounded-full bg-surface shadow-search">
            <button
                ref={searchRef}
                type="button"
                onClick={onOpenSearch}
                className="active:bg-surface-active flex h-full min-w-0 flex-1 items-center gap-3 rounded-l-full pr-2 pl-5 text-left text-ink outline-none"
            >
                <SearchRegular fontSize={22} aria-hidden="true" className="shrink-0 stroke-icon-search"/>
                {placeName&&filter?(
                    // Two parts, so that a long address gets the dots and the term stays whole (design.md, Header).
                    <span className={"flex min-w-0 text-search-both "+textColor}>
                        <span className="truncate">{placeName}</span>
                        <span className="shrink-0 whitespace-pre">{" · "+filterText(filter," ")}</span>
                    </span>
                ):(
                    <span className={"truncate text-search "+textColor}>{placeName??(filter?filterText(filter):strings.map.searchTitle)}</span>
                )}
            </button>
            <span aria-hidden="true" className="h-8 w-px shrink-0 bg-search-divider"/>
            {/* No `press`: a scaled half would come loose from the pill, only the icon scales. The pressed look comes at once and
                fades out, so that a short tap is seen too. pr-2 keeps the icon 30px from the end. */}
            <button
                type="button"
                onClick={onOpenFilters}
                aria-label={filter?strings.map.filtersOn:strings.map.filters}
                aria-haspopup="dialog"
                className={"group flex h-full w-13 shrink-0 items-center justify-center rounded-r-full pr-2 motion-safe:transition-colors motion-safe:duration-350 active:bg-surface-pressed active:duration-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink "+(filter?"text-accent":"text-ink")}
            >
                {/* Drawn glyph (design.md, Iconography): two sliders, as in the mockup. */}
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="motion-safe:transition-transform motion-safe:duration-350 group-active:duration-0 motion-safe:group-active:scale-86">
                    <path d="M4 8h9M19 8h1M4 16h1M11 16h9M13 8a3 3 0 1 0 6 0a3 3 0 1 0-6 0M5 16a3 3 0 1 0 6 0a3 3 0 1 0-6 0"/>
                </svg>
            </button>
        </div>
    )
}

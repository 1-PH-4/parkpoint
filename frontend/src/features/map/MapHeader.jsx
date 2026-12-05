import { MagnifyingGlass, SlidersHorizontal } from "@phosphor-icons/react";

import NotificationButton from "../../components/NotificationButton";
import { strings } from "../../lib/strings";

// Also used by the address search screen, which has the same title row.
export function MapTitleRow(){
    return(
        <div className="flex h-10 items-center justify-between">
            <h1 className="text-title-lg tracking-tight">{strings.map.title}</h1>
            <NotificationButton unread/>
        </div>
    )
}

export default function MapHeader({onOpenSearch,onOpenFilters,searchRef}){
    return(
        <header className="shrink-0 bg-surface px-gutter pt-3 pb-4">
            <MapTitleRow/>
            <div className="mt-3 flex gap-2">
                <button
                    ref={searchRef}
                    type="button"
                    onClick={onOpenSearch}
                    className="flex h-12 min-w-0 flex-1 items-center gap-3 rounded-full border border-border-control bg-surface px-4 text-body text-ink-muted shadow-card active:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                    <MagnifyingGlass size={20} weight="bold" aria-hidden="true" className="shrink-0 text-ink"/>
                    <span className="truncate">{strings.map.headerPlaceholder}</span>
                </button>
                <button
                    type="button"
                    onClick={onOpenFilters}
                    aria-label={strings.map.filters}
                    aria-haspopup="dialog"
                    className="flex size-12 shrink-0 items-center justify-center rounded-md border border-border-control bg-surface shadow-card active:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                    <SlidersHorizontal size={20} weight="bold" aria-hidden="true"/>
                </button>
            </div>
        </header>
    )
}

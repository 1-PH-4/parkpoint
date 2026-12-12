import { ChevronRightRegular } from "@fluentui/react-icons";

import { strings } from "../../lib/strings";

// One reservation on Prehľad: a card with a leading icon, the street and plate, the time, and a caret
// that will open the reservation detail (not built yet).
export default function OwnerReservationRow({icon:Icon,title,subtitle}){
    return(
        <div className="flex min-h-22.5 items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3 shadow-card">
            <Icon fontSize={24} aria-hidden="true" className="shrink-0 text-ink-muted"/>
            <div className="min-w-0 flex-1">
                <p className="truncate text-body">{title}</p>
                <p className="text-body-sm text-ink-muted">{subtitle}</p>
            </div>
            <button
                type="button"
                aria-label={strings.owner.showDetail}
                className="-mr-2.5 flex size-touch shrink-0 items-center justify-center rounded-full active:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
                <ChevronRightRegular fontSize={20} aria-hidden="true" className="text-ink-muted"/>
            </button>
        </div>
    )
}

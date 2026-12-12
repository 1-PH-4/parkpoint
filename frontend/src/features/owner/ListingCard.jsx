import { CheckmarkCircleRegular, ImageRegular, MoreVerticalRegular } from "@fluentui/react-icons";

import { formatAmount } from "../../lib/formatPrice";
import { strings } from "../../lib/strings";

const t=strings.owner

// Listing card (design.md): photo across the top, then name, status badge, row menu, address and price.
// The card does not open anything yet; the row menu will hold the actions.
export default function ListingCard({spot}){
    const url=spot.photos[0]
    return(
        <article className="overflow-hidden rounded-lg border border-border bg-surface shadow-card">
            <div className="flex h-45 items-center justify-center bg-surface-sunken">
                {url?<img src={url} alt={spot.name} className="size-full object-cover"/>:<ImageRegular fontSize={32} aria-hidden="true" className="text-border-strong"/>}
            </div>
            <div className="flex flex-col gap-1 p-4">
                <div className="flex items-center gap-3">
                    <h2 className="min-w-0 flex-1 truncate text-heading">{spot.name}</h2>
                    {/* Only "active" exists in the mock data so far; the other statuses join when the add-spot flow is built. */}
                    <span className="flex h-6 shrink-0 items-center gap-1 rounded-xs bg-success-surface px-2 text-caption">
                        <CheckmarkCircleRegular fontSize={16} aria-hidden="true" className="text-success"/>
                        {t.statusActive}
                    </span>
                    <button
                        type="button"
                        aria-label={t.spotOptions}
                        className="-mx-2.5 -my-2.5 -ml-1 flex size-touch shrink-0 items-center justify-center rounded-full active:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                    >
                        <MoreVerticalRegular fontSize={24} aria-hidden="true"/>
                    </button>
                </div>
                <p className="text-body-sm text-ink-muted">{spot.address+", "+spot.city}</p>
                <p className="mt-0.5 flex items-baseline gap-1.5">
                    <span className="tnum text-num-md">{formatAmount(spot.price)}</span>
                    <span className="text-body-sm text-ink-muted">{strings.common.perHour}</span>
                </p>
            </div>
        </article>
    )
}

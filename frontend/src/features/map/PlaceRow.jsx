import { ArrowUpLeftRegular } from "@fluentui/react-icons";

import { strings } from "../../lib/strings";

// One recent or suggested address. The row selects it; the arrow only copies its name into the field.
export default function PlaceRow({place,icon:Icon,onSelect,onFill}){
    return(
        <li className="group flex items-center pr-1 pl-gutter">
            <button
                type="button"
                onClick={()=>onSelect(place)}
                className="flex min-h-16 min-w-0 flex-1 items-center gap-3.5 text-left active:bg-surface-active focus-visible:outline-2 focus-visible:outline-ink"
            >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-sunken text-ink-muted">
                    <Icon fontSize={20} aria-hidden="true"/>
                </span>
                <span className="flex min-w-0 flex-1 flex-col justify-center self-stretch border-b border-border group-last:border-b-0">
                    <span className="truncate text-body-strong">{place.name}</span>
                    {place.location&&<span className="truncate text-body-sm text-ink-muted">{place.location}</span>}
                </span>
            </button>
            <button
                type="button"
                onClick={()=>onFill(place)}
                aria-label={strings.search.fill+" "+place.name}
                className="press flex h-touch w-touch shrink-0 items-center justify-center rounded-full text-ink-muted active:bg-surface-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
                <ArrowUpLeftRegular fontSize={20} aria-hidden="true"/>
            </button>
        </li>
    )
}

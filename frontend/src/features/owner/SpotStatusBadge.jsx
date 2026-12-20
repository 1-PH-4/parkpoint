import { strings } from "../../lib/strings";

const t=strings.owner

// Status of a listing as the pill on a photo (11i, "Listing · on a photo card"): a coloured dot plus a word, never colour alone.
// active = green, paused = grey, incomplete ("Čaká na doplnenie") = red.
const statuses={
    active:{label:t.statusActive,dot:"bg-success-on-dark"},
    paused:{label:t.statusPaused,dot:"bg-ink-placeholder"},
    incomplete:{label:t.statusIncomplete,dot:"bg-danger"},
}

export default function SpotStatusBadge({status,className=""}){
    const {label,dot}=statuses[status]??statuses.active
    return(
        <span className={"flex h-7 items-center gap-1.5 rounded-full bg-chip-on-photo px-2.5 text-caption font-bold text-on-ink "+className}>
            <span aria-hidden="true" className={"size-2 rounded-full "+dot}/>
            {label}
        </span>
    )
}

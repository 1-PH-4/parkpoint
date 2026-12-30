import { strings } from "../lib/strings";

// "Majiteľ" chip: one of the two owner-mode markers (the other is the switch). design.md, Owner-mode chip.
export default function OwnerChip({className=""}){
    return(
        <span className={"flex h-6 shrink-0 items-center rounded-full bg-ink-fill px-2.5 text-caption text-on-ink "+className}>
            {strings.common.ownerChip}
        </span>
    )
}

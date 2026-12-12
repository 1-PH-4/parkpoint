import { formatAmount } from "../lib/formatPrice";

// An amount paid (design.md, Typography): the number in num-card, its € in label-sm.
// `strong` (the active reservation) makes the € weight 700 and ink instead of ink-muted.
export default function PaidAmount({value,strong=false}){
    return(
        <span className="flex items-baseline gap-0.75">
            <span className="tnum text-num-card">{formatAmount(value)}</span>
            <span className={"text-label-sm "+(strong?"font-bold":"text-ink-muted")}>€</span>
        </span>
    )
}

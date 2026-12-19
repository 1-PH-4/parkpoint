import { formatAmount } from "../../lib/formatPrice";

// The sticky bottom bar of the booking flow: the amount at the left, the one primary button takes the rest (design.md, Shell).
export default function StickyBar({amount,children}){
    return(
        <div className="flex flex-none items-center gap-4 border-t border-border bg-surface p-4 pb-safe-bottom">
            <span className="flex shrink-0 items-baseline gap-1">
                <span className="text-num-lg">{formatAmount(amount)}</span>
                <span className="text-body-sm text-ink-muted">€</span>
            </span>
            <div className="flex flex-1 flex-col">{children}</div>
        </div>
    )
}

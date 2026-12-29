import { formatAmount } from "../../lib/formatPrice";

// The bottom bar of 2a and 2b: the price the customer pays at the left (with an optional note under it), the one primary button
// takes the rest. The price block has a fixed minimum width so the button is the same width on both screens.
export default function StickyBar({amount,note,children}){
    return(
        // The outer box adds the phone safe area; the inner one keeps 24px under the button.
        <div className="relative z-10 flex-none bg-surface pb-safe-bottom shadow-bar-up">
            <div className="flex items-center gap-4 px-4 pt-3 pb-6">
                <div className="min-w-27 shrink-0">
                    <span className="flex items-baseline gap-1">
                        <span className="tnum text-num-lg font-extrabold">{formatAmount(amount)}</span>
                        <span className="text-body-sm text-ink-secondary">€</span>
                    </span>
                    {note&&<p className="text-caption font-medium text-ink-secondary">{note}</p>}
                </div>
                <div className="flex flex-1 flex-col">{children}</div>
            </div>
        </div>
    )
}

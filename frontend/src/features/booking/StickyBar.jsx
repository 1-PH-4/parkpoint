import { formatAmount } from "../../lib/formatPrice";

// The sticky bottom bar of Detail miesta, Rezervovať and Súhrn (design.md, Shell): one component so the bar is identical on every
// screen. The amount is at the left (the suffix is "€" or "€ / hod"), the one primary button takes the rest.
// The price block has a fixed minimum width so the button is the same width whatever the suffix is.
export default function StickyBar({amount,suffix="€",children}){
    return(
        // The outer box adds the phone safe area; the inner one keeps the 16px around the button, so the bar never sits on the screen edge.
        <div className="flex-none border-t border-border bg-surface pb-safe-bottom">
          <div className="flex items-center gap-4 p-4">
            <span className="flex min-w-28 shrink-0 items-baseline gap-1">
                <span className="text-num-lg">{formatAmount(amount)}</span>
                <span className="text-body-sm text-ink-muted">{suffix}</span>
            </span>
            <div className="flex flex-1 flex-col">{children}</div>
          </div>
        </div>
    )
}

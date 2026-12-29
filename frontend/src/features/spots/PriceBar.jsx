import Button from "../../components/Button";
import { formatAmount } from "../../lib/formatPrice";
import { strings } from "../../lib/strings";

// The bottom bar of a spot: the hourly price and "Rezervovať". Shared by the spot card on the map and Detail miesta.
export default function PriceBar({price,onBook}){
    return(
        <div className="relative z-10 flex flex-none items-center gap-4 border-t border-border bg-surface pt-3 pr-4 pl-5 pb-sheet">
            <span className="flex min-w-27 items-baseline gap-1">
                <span className="tnum text-num-lg font-extrabold">{formatAmount(price)}</span>
                <span className="text-body-sm text-ink-secondary">{strings.common.perHour}</span>
            </span>
            <Button className="flex-1" onClick={onBook}>{strings.map.reserve}</Button>
        </div>
    )
}

import { AddRegular, SubtractRegular } from "@fluentui/react-icons";
import { useState } from "react";

import { formatAmount } from "../../lib/formatPrice";
import { strings } from "../../lib/strings";

const t=strings.owner.priceScreen
const STEP=0.1
const MIN=0.1
const MAX=20
const round=(price)=>Math.round(price*100)/100
// What the owner typed ("2,5" or "2.5") as a price between MIN and MAX; an empty or broken text gives the fallback.
const parse=(text,fallback)=>{
    const number=Number(text.replace(",","."))
    if(!text.trim()||!Number.isFinite(number)) return fallback
    return round(Math.min(MAX,Math.max(MIN,number)))
}
const stepper="press flex size-14 flex-none items-center justify-center rounded-full bg-surface-muted active:bg-surface-sunken disabled:text-ink-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"

// The price field of 15c, shared with the wizard step 6e: the owner can type the price or use − / +. `text` is what is in the field
// while typing; it is tidied up (limits, two decimals) when the field loses focus. `initial` is the price the field starts with,
// `onChange(price)` gets the current valid price (a number) after every change, `recommended` is the amount of the callout under it.
// `wizard` gives the callout the orange look of 6e (one of the three places where design.md allows `accent-tint`).
export default function PriceField({initial,recommended,onChange,wizard=false}){
    const [text,setText]=useState(formatAmount(initial))
    const price=parse(text,initial)

    const type=(next)=>{
        setText(next)
        onChange(parse(next,price))
    }
    const change=(step)=>{
        const next=parse(String(price+step),price)
        setText(formatAmount(next))
        onChange(next)
    }

    return(
        <div className="flex flex-col gap-3 px-4">
            <div className={"flex h-20 items-center justify-between rounded-full border border-border bg-surface px-3"}>
                <button type="button" aria-label={t.lower} disabled={price<=MIN} onClick={()=>change(-STEP)} className={stepper}>
                    <SubtractRegular fontSize={22} aria-hidden="true"/>
                </button>
                <span className="flex items-baseline gap-1.5">
                    <input
                        type="text"
                        inputMode="decimal"
                        aria-label={t.field}
                        value={text}
                        onChange={(event)=>type(event.target.value)}
                        onBlur={()=>setText(formatAmount(price))}
                        onFocus={(event)=>event.target.select()}
                        className="tnum w-28 bg-transparent text-center text-num-ticket text-ink outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                    />
                    <span className="text-body-strong text-ink-muted">{strings.common.perHour}</span>
                </span>
                <button type="button" aria-label={t.higher} disabled={price>=MAX} onClick={()=>change(STEP)} className={stepper}>
                    <AddRegular fontSize={22} aria-hidden="true"/>
                </button>
            </div>
            <p className={wizard?"rounded-xl border-callout border-accent bg-accent-tint px-4 py-3 text-body-sm":"rounded-lg border border-border bg-surface p-4 text-body-sm"}>
                {t.recommendedBefore} <b className="tnum">{formatAmount(recommended)+" "+strings.common.perHour}</b> {t.recommendedAfter}
            </p>
        </div>
    )
}

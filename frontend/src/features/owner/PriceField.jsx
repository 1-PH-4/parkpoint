import { AddRegular, SubtractRegular } from "@fluentui/react-icons";
import { useRef, useState } from "react";

import { formatAmount, formatPrice } from "../../lib/formatPrice";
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

// The price field of Cena (15c) and of the wizard step 6e: the owner can type the price or use − / +. `text` is what is in the field
// while typing; it is tidied up (limits, two decimals) when the field loses focus. `initial` is the price the field starts with,
// `onChange(price)` gets the current valid price (a number) after every change. Under it a card offers the `recommended` price
// with "Použiť", only while the price differs from it.
export default function PriceField({initial,recommended,onChange}){
    const [text,setText]=useState(formatAmount(initial))
    const price=parse(text,initial)
    const fieldRef=useRef(null)
    const inputRef=useRef(null)

    const type=(next)=>{
        setText(next)
        onChange(parse(next,price))
    }
    const change=(step)=>{
        const next=parse(String(price+step),price)
        setText(formatAmount(next))
        onChange(next)
    }

    const apply=(event)=>{
        // The button is about to disappear with its card, so focus moves first. A keyboard press (detail 0) goes into the input;
        // after a tap it goes to the card around it, because a focused input would open the phone keyboard.
        const target=event.detail===0?inputRef:fieldRef
        target.current.focus()
        setText(formatAmount(recommended))
        onChange(recommended)
    }

    return(
        <div className="flex flex-col gap-3 px-4">
            <div ref={fieldRef} role="group" aria-label={t.field} tabIndex={-1} className="flex h-20 items-center justify-between rounded-full bg-surface px-3 shadow-group outline-none">
                <button type="button" aria-label={t.lower} disabled={price<=MIN} onClick={()=>change(-STEP)} className={stepper}>
                    <SubtractRegular fontSize={22} aria-hidden="true"/>
                </button>
                <span className="flex items-baseline gap-1.5">
                    <input
                        ref={inputRef}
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
            {round(price)!==round(recommended)&&(
                <div className="flex items-center gap-3 rounded-lg bg-surface py-3 pr-3 pl-4.5 shadow-group">
                    <p className="min-w-0 flex-1">
                        <span className="tnum block text-subhead">{t.recommend.replace("{price}",formatPrice(recommended))}</span>
                        <span className="block text-body-sm text-ink-secondary">{t.recommendHint}</span>
                    </p>
                    <button type="button" onClick={apply} className="press h-11 flex-none rounded-full bg-ink px-4.5 text-button-sm text-on-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">{t.use}</button>
                </div>
            )}
        </div>
    )
}

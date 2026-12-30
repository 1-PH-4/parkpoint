import { useEffect, useRef, useState } from "react";
import { CheckmarkCircleFilled, ChevronRightRegular } from "@fluentui/react-icons";

import BottomSheet from "../../components/BottomSheet";
import { strings } from "../../lib/strings";
import { brandLogos } from "../payments/brandLogos";
import { methodName } from "../payments/methodName";

const t=strings.summary
const GOOGLE_PAY="googlepay"

// What a method is called on screen: "Visa ···· 4242" or "Google Pay". `method` is a saved card, or null for Google Pay.
const nameOf=(method)=>method?methodName(method):strings.payments.brands.googlepay
const logoOf=(method)=>brandLogos[method?method.brand:GOOGLE_PAY]

// The logo in a small bordered tile, the same size for every method (like the payment rows of other apps).
function LogoTile({method}){
    const logo=logoOf(method)
    return(
        <span aria-hidden="true" className="flex h-9 w-14 flex-none items-center justify-center rounded-sm border border-border bg-fixed-white text-on-fixed-white">
            {logo?<img src={logo.src} alt="" className={logo.height+" w-auto"}/>:<span className="text-caption font-bold">{nameOf(method)}</span>}
        </span>
    )
}

// The "Platba" block of Súhrn: the chosen way to pay in one row, a tap opens the sheet to change it.
export function PaymentRow({method,disabled,onOpen}){
    return(
        <section className="mx-4 flex flex-col gap-2">
            <h2 className="text-subhead">{t.payTitle}</h2>
            <button
                type="button"
                disabled={disabled}
                onClick={onOpen}
                aria-label={t.changeMethod+": "+nameOf(method)}
                className="press press-surface flex min-h-16 items-center gap-3 rounded-md bg-surface px-3 text-left shadow-group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:opacity-35"
            >
                <LogoTile method={method}/>
                <span className="tnum flex-1 text-subhead">{nameOf(method)}</span>
                <span className="flex items-center text-label text-ink-muted">
                    {t.changeMethod}
                    <ChevronRightRegular fontSize={20} aria-hidden="true"/>
                </span>
            </button>
        </section>
    )
}

// The list of ways to pay: every saved card and Google Pay, one is chosen. Choosing closes the sheet.
// A tap greys the row at once (`active:` while the finger is down, `tapped` after it lifts) and the choice is applied
// TAP_MS later, so the grey row is seen before the sheet slides away. A second tap in that time is ignored.
// shortcut: adding a new card is not offered here: leaving the booking for Platobné karty would lose the chosen term.
const TAP_MS=120

export function PaymentSheet({methods,selected,onSelect,onClose}){
    const options=[...methods,null] // null is Google Pay
    const [tapped,setTapped]=useState(null) // key of the tapped row
    const timer=useRef(null)
    useEffect(()=>()=>clearTimeout(timer.current),[]) // the sheet was closed another way: nothing is applied later
    const choose=(method,key,close)=>{
        if(tapped!==null) return
        setTapped(key)
        timer.current=setTimeout(()=>{onSelect(method);close()},TAP_MS)
    }
    return(
        <BottomSheet handle title={t.sheetTitle} onClose={onClose}>
            {(close)=>(
                <div className="flex flex-col gap-3 pb-2">
                    <div role="radiogroup" aria-label={t.sheetTitle} className="flex flex-col">
                        {options.map((method)=>{
                            const key=method?method.id:GOOGLE_PAY
                            const isSelected=method===selected
                            return(
                                <button
                                    key={key}
                                    type="button"
                                    role="radio"
                                    aria-checked={isSelected}
                                    onClick={()=>choose(method,key,close)}
                                    className={"flex min-h-16 items-center gap-3 border-b border-border text-left last:border-b-0 active:bg-surface-active focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink "+(tapped===key?"bg-surface-active":"")}
                                >
                                    <LogoTile method={method}/>
                                    <span className="flex flex-1 flex-col">
                                        <span className="tnum text-subhead">{nameOf(method)}</span>
                                        {method&&<span className="text-caption text-ink-muted">{strings.payments.validUntil+" "+method.expiry}</span>}
                                    </span>
                                    {isSelected?<CheckmarkCircleFilled fontSize={24} aria-hidden="true"/>:<span aria-hidden="true" className="size-6 rounded-full border border-border"/>}
                                </button>
                            )
                        })}
                    </div>
                    {methods.length===0&&<p className="text-body-sm text-ink-muted">{t.noMethod}</p>}
                </div>
            )}
        </BottomSheet>
    )
}

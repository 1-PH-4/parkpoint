import { ErrorCircleRegular, InfoRegular, LockClosedRegular, ShieldCheckmarkRegular } from "@fluentui/react-icons";
import { useState, useSyncExternalStore } from "react";
import { Navigate, useNavigate, useOutletContext } from "react-router-dom";

import { getNow } from "../../api/clock";
import { getDefaultPaymentMethod, getPaymentMethodList, subscribePaymentMethods } from "../../api/paymentMethods";
import { payReservation } from "../../api/reservations";
import Button from "../../components/Button";
import OfflineBanner from "../../components/OfflineBanner";
import { formatDuration, localIso, termMinutes } from "../../lib/formatDate";
import { formatPrice } from "../../lib/formatPrice";
import { freeCancelText } from "../../lib/freeCancel";
import useBack from "../../hooks/useBack";
import { strings } from "../../lib/strings";
import { formatDayLine, formatHours, formatWindow } from "./bookingFormat";
import BookingHeader from "./BookingHeader";
import ConfirmedSheet from "./ConfirmedSheet";
import { PaymentRow, PaymentSheet } from "./PaymentChoice";
import StickyBar from "./StickyBar";

const t=strings.summary

function Row({label,value,strong=false}){
    return(
        <div className="flex items-baseline justify-between">
            <span className={strong?"text-subhead":"text-button-sm font-medium text-ink-muted"}>{label}</span>
            <span className={strong?"text-num-summary":"text-button-sm"}>{value}</span>
        </div>
    )
}

// Until when the reservation can be cancelled for free, or that it no longer can.
function FreeCancel({start}){
    const text=freeCancelText(start,getNow())
    return(
        <div className="mx-4 flex items-center gap-2.5 text-label">
            {text
                ?<ShieldCheckmarkRegular fontSize={20} aria-hidden="true" className="shrink-0 text-success"/>
                :<InfoRegular fontSize={20} aria-hidden="true" className="shrink-0 text-ink-secondary"/>}
            <span>{text??strings.common.noFreeCancel}</span>
        </div>
    )
}

// Súhrn (2b) and the payment: processing and failed are states of this screen, the confirmation (2c) is a sheet over it.
export default function BookingSummary(){
    const {spot,booking,vehicles,online,distance}=useOutletContext()
    const {term,price}=booking
    const vehicle=vehicles.selected
    const navigate=useNavigate()
    const goBack=useBack("/spots/"+spot.id+"/book")
    const [phase,setPhase]=useState("idle") // "idle" | "processing" | "failed" | "unavailable" | "done"
    const [reservation,setReservation]=useState(null)
    // One id per summary screen: paying again after a failure can never create a second reservation.
    // (randomUUID needs https or localhost; the fallback keeps a phone on the dev server working.)
        // What the user pays with: a saved card, or Google Pay (null). The default card is chosen first; with no card it is Google Pay.
    // shortcut: no real Google Pay sheet; the real app gets a token from Google Pay and passes it to Stripe.
    const methods=useSyncExternalStore(subscribePaymentMethods,getPaymentMethodList)
    const [chosenId,setChosenId]=useState(undefined) // undefined = not chosen yet, null = Google Pay
    const [sheet,setSheet]=useState(false)
    const selectedMethod=chosenId===undefined?(getDefaultPaymentMethod()??null):(methods.find((m)=>m.id===chosenId)??null)
    const [attemptId]=useState(()=>globalThis.crypto?.randomUUID?.()??Date.now()+"-"+Math.random())

    if(!term||!vehicle) return <Navigate to={"/spots/"+spot.id+"/book"} replace/>
    const minutes=termMinutes(term.date,term.from,term.to) // the real length, which the price is for

    const pay=async()=>{
        setPhase("processing")
        try{
            setReservation(await payReservation({spot,term,vehicle,attemptId}))
            setPhase("done")
        }catch(error){
            if(error.code==="taken"){
                booking.setTaken(true)
                navigate("/spots/"+spot.id+"/book",{replace:true})
            }else if(error.code==="location_unavailable"){
                // The server has no private details (address) for this spot: no charge, and another card would not help.
                setPhase("unavailable")
            }else setPhase("failed")
        }
    }

    const processing=phase==="processing"
    return(
        <div className="relative flex h-full flex-col bg-surface-muted">
            <BookingHeader spot={spot} distance={distance} onBack={goBack} backDisabled={processing}/>
            {!online&&<OfflineBanner>{strings.booking.offline}</OfflineBanner>}
            <main className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pb-4">
                {/* The white top bar goes on: term, address and plate, full width. The price stays in its own card. */}
                <div className="flex-none bg-surface shadow-bar">
                    <div className="px-4 pt-2.25">
                        <p className="tnum whitespace-nowrap text-time-fit">{formatWindow(term.from,term.to)}</p>
                        <p className="text-lead text-ink-secondary">{formatDayLine(term.date,minutes)}</p>
                    </div>
                    <div className="flex items-center justify-between gap-3 px-4 pt-4.5 pb-4">
                        <span className="flex items-center gap-2 text-body-sm text-ink-secondary">
                            <LockClosedRegular fontSize={16} aria-hidden="true"/>
                            {t.addressAfterPayment}
                        </span>
                        <span className="flex-none text-label font-bold tracking-wide whitespace-nowrap">{vehicle.plate}</span>
                    </div>
                </div>

                <article className="mx-4 flex-none rounded-md bg-surface shadow-group">
                    <section className="flex flex-col gap-2 p-4">
                        <Row label={formatHours(price.hours)+" "+t.hours+" × "+formatPrice(spot.price)} value={formatPrice(price.base)}/>
                        <Row label={t.fee} value={formatPrice(price.fee)}/>
                        <div className="my-1 h-px bg-border"/>
                        <Row strong label={t.total} value={formatPrice(price.total)}/>
                        <span className="text-caption font-medium text-ink-muted">{t.vat+" "+formatPrice(price.vat)}</span>
                        {/* The night the clocks change: the real length differs from the clock times, and so does the price. */}
                        {minutes!==term.to-term.from&&(
                            <span className="text-caption font-medium text-ink-muted">{t.clockChange.replace("{duration}",formatDuration(minutes))}</span>
                        )}
                    </section>
                </article>

                <PaymentRow method={selectedMethod} disabled={processing} onOpen={()=>setSheet(true)}/>

                {phase==="unavailable"?(
                    <div role="alert" className="mx-4 flex items-start gap-3 rounded-md bg-danger-surface p-4">
                        <ErrorCircleRegular fontSize={20} aria-hidden="true" className="shrink-0 text-danger"/>
                        <span className="text-body-sm">{t.unavailable}</span>
                    </div>
                ):phase==="failed"?(
                    <>
                        <div role="alert" className="mx-4 flex items-start gap-3 rounded-md bg-danger-surface p-4">
                            <ErrorCircleRegular fontSize={20} aria-hidden="true" className="shrink-0 text-danger"/>
                            <span className="text-body-sm">{t.failed}</span>
                        </div>
                        <Button variant="text" className="-mt-3 self-start" onClick={()=>setSheet(true)}>{t.changeCard}</Button>
                    </>
                ):<FreeCancel start={localIso(term.date,term.from)}/>}
            </main>
            <StickyBar amount={price.total}>
                <Button busy={processing} busyLabel={t.processing} disabled={!online||phase==="unavailable"} onClick={pay}>
                    {phase==="failed"?t.payAgain:t.pay}
                </Button>
            </StickyBar>
            {sheet&&<PaymentSheet methods={methods} selected={selectedMethod} onSelect={(m)=>setChosenId(m?m.id:null)} onClose={()=>setSheet(false)}/>}
            {phase==="done"&&<ConfirmedSheet reservation={reservation}/>}
        </div>
    )
}

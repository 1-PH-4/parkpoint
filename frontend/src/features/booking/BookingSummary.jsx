import { ErrorCircleRegular, LockClosedRegular, ShieldCheckmarkRegular } from "@fluentui/react-icons";
import { useState, useSyncExternalStore } from "react";
import { Navigate, useNavigate, useOutletContext } from "react-router-dom";

import { getDefaultPaymentMethod, getPaymentMethodList, subscribePaymentMethods } from "../../api/paymentMethods";
import { payReservation } from "../../api/reservations";
import Button from "../../components/Button";
import DetailHeader from "../../components/DetailHeader";
import OfflineBanner from "../../components/OfflineBanner";
import { formatDistance } from "../../lib/distance";
import { formatPrice } from "../../lib/formatPrice";
import useBack from "../../hooks/useBack";
import { strings } from "../../lib/strings";
import { dayWord, formatHours, formatWindow } from "./bookingFormat";
import ConfirmedSheet from "./ConfirmedSheet";
import { PaymentRow, PaymentSheet } from "./PaymentChoice";
import StickyBar from "./StickyBar";

const t=strings.summary

function Row({label,value,strong=false}){
    return(
        <div className="flex items-baseline justify-between">
            <span className={strong?"text-subhead":"text-button-sm font-medium text-ink-muted"}>{label}</span>
            <span className={strong?"text-title":"text-button-sm"}>{value}</span>
        </div>
    )
}

// Súhrn (2c) and the payment: processing and failed are states of this screen, the confirmation (2d) is a sheet over it.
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
        <div className="relative flex h-full flex-col bg-surface">
            <DetailHeader title={t.title} onBack={goBack} backDisabled={processing}/>
            {!online&&<OfflineBanner>{strings.booking.offline}</OfflineBanner>}
            <main className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto pb-4">
                <article className="flex-none border-b border-border">
                    <div className="relative h-47.5 bg-surface-sunken text-on-ink">
                        {spot.photos[0]&&<img src={spot.photos[0]} alt="" className="size-full object-cover"/>}
                        <div aria-hidden="true" className="absolute inset-0 bg-photo-fade"/>
                        <h2 className="absolute inset-x-4 bottom-3.5 text-title">{spot.name}</h2>
                    </div>
                    <div className="flex flex-col gap-3.5 p-4">
                        <div className="flex items-end justify-between gap-3">
                            <div className="flex flex-col">
                                <span className="text-label-sm font-medium text-ink-soft">{dayWord(term.date)}</span>
                                <span className="tnum text-num-sheet">{formatWindow(term.from,term.to)}</span>
                            </div>
                            {distance!==null&&<span className="flex h-8 flex-none items-center rounded-full bg-surface-muted px-3 text-body-sm font-bold whitespace-nowrap">{formatDistance(distance)}</span>}
                        </div>
                        <div className="flex items-center justify-between gap-3 border-t border-border pt-3.5">
                            <span className="flex items-center gap-2 text-label-sm text-ink-soft">
                                <LockClosedRegular fontSize={16} aria-hidden="true"/>
                                {t.addressAfterPayment}
                            </span>
                            <span className="flex-none text-body-sm font-bold tracking-wide whitespace-nowrap">{vehicle.plate}</span>
                        </div>
                    </div>
                </article>

                <section className="mx-4 flex flex-col gap-2">
                    <Row label={formatHours(price.hours)+" "+t.hours+" × "+formatPrice(spot.price)} value={formatPrice(price.base)}/>
                    <Row label={t.fee} value={formatPrice(price.fee)}/>
                    <div className="my-1 h-px bg-border"/>
                    <Row strong label={t.total} value={formatPrice(price.total)}/>
                    <span className="text-caption font-medium text-ink-muted">{t.vat+" "+formatPrice(price.vat)}</span>
                </section>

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
                ):(
                    <div className="mx-4 flex items-center gap-2.5 text-label">
                        <ShieldCheckmarkRegular fontSize={20} aria-hidden="true" className="shrink-0 text-success"/>
                        <span>{t.freeCancel}</span>
                    </div>
                )}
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

import { AddRegular, SubtractRegular } from "@fluentui/react-icons";
import { useState } from "react";
import { useParams } from "react-router-dom";

import { getRecommendedPrice, updateOwnerSpot } from "../api/ownerSpots";
import EditShell from "../features/owner/EditShell";
import useBack from "../hooks/useBack";
import useOwnerSpot from "../hooks/useOwnerSpot";
import { formatAmount } from "../lib/formatPrice";
import { strings } from "../lib/strings";

const t=strings.owner.priceScreen
const STEP=0.1
const MIN=0.1
const MAX=20
const round=(price)=>Math.round(price*100)/100
const stepper="flex size-14 flex-none items-center justify-center rounded-full bg-surface-muted active:bg-surface-sunken disabled:text-ink-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"

// The draft lives here: the price on screen is a copy, the store changes only when "Uložiť" succeeds.
function PriceForm({spot}){
    const goBack=useBack("/owner/spots/"+spot.id+"/edit")
    const [price,setPrice]=useState(spot.price)
    const recommended=getRecommendedPrice(spot)
    const change=(step)=>setPrice((current)=>round(Math.min(MAX,Math.max(MIN,current+step))))

    return(
        <EditShell title={t.title} onBack={goBack} draftKey={String(price)} onSave={()=>updateOwnerSpot(spot.id,{price})}>
            <div className="flex flex-col gap-5.5 pt-5 pb-4">
                <p className="px-4 text-body-sm text-ink-muted">{t.intro}</p>
                <div className="flex flex-col gap-3 px-4">
                    <div className="flex h-20 items-center justify-between rounded-full border border-border bg-surface px-3">
                        <button type="button" aria-label={t.lower} disabled={price<=MIN} onClick={()=>change(-STEP)} className={stepper}>
                            <SubtractRegular fontSize={22} aria-hidden="true"/>
                        </button>
                        <span aria-live="polite" className="flex items-baseline gap-1.5">
                            <span className="tnum text-num-ticket">{formatAmount(price)}</span>
                            <span className="text-body-strong text-ink-muted">{strings.common.perHour}</span>
                        </span>
                        <button type="button" aria-label={t.higher} disabled={price>=MAX} onClick={()=>change(STEP)} className={stepper}>
                            <AddRegular fontSize={22} aria-hidden="true"/>
                        </button>
                    </div>
                    <p className="rounded-lg border border-border bg-surface p-4 text-body-sm">
                        {t.recommendedBefore} <b className="tnum">{formatAmount(recommended)+" "+strings.common.perHour}</b> {t.recommendedAfter}
                    </p>
                </div>
            </div>
        </EditShell>
    )
}

// Cena (15c). The spot comes from the store by the route id.
export default function OwnerSpotPricePage(){
    const {id}=useParams()
    const spot=useOwnerSpot(id)
    const goBack=useBack("/owner/spots")
    if(!spot) return <EditShell title={t.title} onBack={goBack} missing/>
    return <PriceForm spot={spot}/>
}

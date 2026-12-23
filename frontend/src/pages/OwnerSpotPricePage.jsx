import { useState } from "react";
import { useParams } from "react-router-dom";

import { getRecommendedPrice, updateOwnerSpot } from "../api/ownerSpots";
import EditShell from "../features/owner/EditShell";
import PriceField from "../features/owner/PriceField";
import useBack from "../hooks/useBack";
import useOwnerSpot from "../hooks/useOwnerSpot";
import { strings } from "../lib/strings";

const t=strings.owner.priceScreen

// The draft lives here: the price on screen is a copy, the store changes only when "Uložiť" succeeds.
function PriceForm({spot}){
    const goBack=useBack("/owner/spots/"+spot.id+"/edit")
    const [price,setPrice]=useState(spot.price)

    return(
        <EditShell title={t.title} onBack={goBack} draftKey={String(price)} onSave={()=>updateOwnerSpot(spot.id,{price})}>
            <div className="flex flex-col gap-5.5 pt-5 pb-4">
                <p className="px-4 text-body-sm text-ink-muted">{t.intro}</p>
                <PriceField initial={spot.price} recommended={getRecommendedPrice(spot)} onChange={setPrice}/>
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

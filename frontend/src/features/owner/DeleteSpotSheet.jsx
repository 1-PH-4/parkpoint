import { useState } from "react";

import { deleteOwnerSpot } from "../../api/ownerSpots";
import ConfirmSheet from "../../components/ConfirmSheet";
import { strings } from "../../lib/strings";

const t=strings.owner.deleteSheet

// The destructive confirmation (the shared ConfirmSheet). Nothing is deleted before "Odstrániť" is pressed.
// On success the spot leaves the store, so the list under the sheet updates by itself; the sheet closes with its animation.
export default function DeleteSpotSheet({spot,onClose}){
    const [busy,setBusy]=useState(false)
    const [error,setError]=useState(false)

    const confirm=async(close)=>{
        setBusy(true)
        setError(false)
        try{
            await deleteOwnerSpot(spot.id)
            close()
        }catch{
            setError(true)
            setBusy(false)
        }
    }

    return(
        <ConfirmSheet title={t.title} cancelLabel={t.keep} confirmLabel={t.confirm} busy={busy} error={error?t.error:undefined} onConfirm={confirm} onAnswer={onClose}>
            <p>{t.text.replace("{name}",spot.name)}</p>
        </ConfirmSheet>
    )
}

import { useState } from "react";

import { deleteOwnerSpot } from "../../api/ownerSpots";
import BottomSheet from "../../components/BottomSheet";
import Button from "../../components/Button";
import MessageBlock from "../../components/MessageBlock";
import { strings } from "../../lib/strings";

const t=strings.owner.deleteSheet

// The destructive confirmation sheet (11h: red "Odstrániť" as the last step). Nothing is deleted before it is pressed.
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
        <BottomSheet title={t.title} onClose={onClose}>
            {(close)=>(
                <div className="flex flex-col gap-4 pt-2">
                    <p className="text-body">{t.text.replace("{name}",spot.name)}</p>
                    {error&&<MessageBlock kind="error">{t.error}</MessageBlock>}
                    <div className="flex flex-col gap-1">
                        <Button variant="danger" busy={busy} busyLabel={t.confirm} onClick={()=>confirm(close)}>{t.confirm}</Button>
                        <Button variant="text" onClick={close}>{t.keep}</Button>
                    </div>
                </div>
            )}
        </BottomSheet>
    )
}

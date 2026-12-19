import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { cancelBooking } from "../../api/bookings";
import BottomSheet from "../../components/BottomSheet";
import Button from "../../components/Button";
import { formatPrice } from "../../lib/formatPrice";
import { strings } from "../../lib/strings";
import { freeCancelUntil } from "./bookingTimes";

const t=strings.bookings.detail.cancelSheet

// The confirmation before a cancellation (design.md: a destructive sheet; spec 16: the time left for free cancellation and the refund).
// Nothing is cancelled before "Stornovať rezerváciu" is pressed, and the server checks the deadline again.
// On success the reservation is in História as "Zrušená · vrátené".
export default function CancelSheet({booking,onClose}){
    const navigate=useNavigate()
    const [busy,setBusy]=useState(false)
    const [error,setError]=useState(null)

    const confirm=async()=>{
        setBusy(true)
        setError(null)
        try{
            await cancelBooking(booking.id)
            navigate("/bookings?tab=history",{replace:true})
        }catch(e){
            setError(e.code==="too_late"?t.tooLate:t.error)
            setBusy(false)
        }
    }

    return(
        <BottomSheet title={t.title} onClose={onClose}>
            {(close)=>(
                <div className="flex flex-col gap-4 pt-2">
                    <div className="flex flex-col gap-1">
                        <p className="text-body">{t.until.replace("{time}",freeCancelUntil(booking))}</p>
                        <p className="text-body-sm text-ink-muted">{t.refund.replace("{amount}",formatPrice(booking.amount))}</p>
                    </div>
                    {error&&<p role="alert" className="rounded-md bg-danger-surface p-4 text-body-sm">{error}</p>}
                    <div className="flex flex-col gap-1">
                        <Button variant="danger" busy={busy} busyLabel={t.confirm} onClick={confirm}>{t.confirm}</Button>
                        <Button variant="text" onClick={close}>{t.keep}</Button>
                    </div>
                </div>
            )}
        </BottomSheet>
    )
}

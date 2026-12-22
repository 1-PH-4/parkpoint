import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { cancelBooking } from "../../api/bookings";
import ConfirmSheet from "../../components/ConfirmSheet";
import { formatPrice } from "../../lib/formatPrice";
import { strings } from "../../lib/strings";
import { freeCancelUntil } from "./bookingTimes";

const t=strings.bookings.detail.cancelSheet

// The confirmation before a cancellation (the shared ConfirmSheet; spec 16: the time left for free cancellation and the refund).
// Nothing is cancelled before "Stornovať" is pressed, and the server checks the deadline again.
// On success the reservation is in História as "Stornovaná · vrátené".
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
        <ConfirmSheet title={t.title} cancelLabel={t.keep} confirmLabel={t.confirm} busy={busy} error={error} onConfirm={confirm} onAnswer={onClose}>
            <p>{t.until.replace("{time}",freeCancelUntil(booking))}</p>
            <p>{t.refund.replace("{amount}",formatPrice(booking.amount))}</p>
        </ConfirmSheet>
    )
}

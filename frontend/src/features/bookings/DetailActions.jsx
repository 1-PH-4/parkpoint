import { ArrowClockwiseRegular, LocationArrowFilled } from "@fluentui/react-icons";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { canRebook } from "../../api/bookings";
import Button from "../../components/Button";
import { directionsUrl } from "../../lib/mapsLink";
import { strings } from "../../lib/strings";
import CancelSheet from "./CancelSheet";
import { canCancel, freeCancelUntil } from "./bookingTimes";

const t=strings.bookings.detail

// The sticky bar of the reservation detail, per variant:
// live: Navigovať. upcoming: Navigovať, "Stornovať rezerváciu" and the free-cancellation line. completed: Rezervovať znova.
// After the free-cancellation deadline the cancel button is removed (not disabled) and the line says it was possible until then.
export default function DetailActions({booking,variant}){
    const navigate=useNavigate()
    const [sheet,setSheet]=useState(false)
    const [unavailable,setUnavailable]=useState(false)

    // Opens 2b for the same spot with the vehicle preselected. 2b starts from its own default term, never the old one.
    const rebook=()=>{
        if(!canRebook(booking.spot_id)){
            setUnavailable(true)
            return
        }
        navigate("/spots/"+booking.spot_id+"/book",{state:{vehiclePlate:booking.vehicle.plate}})
    }

    return(
        <div className="flex flex-none flex-col gap-1 border-t border-border bg-surface p-4 pb-safe-bottom">
            {variant==="completed"?(
                <>
                    {unavailable&&<p role="alert" className="mb-2 rounded-md bg-danger-surface p-4 text-body-sm">{t.rebookUnavailable}</p>}
                    <Button onClick={rebook}>
                        <ArrowClockwiseRegular fontSize={20} aria-hidden="true"/>
                        {t.rebook}
                    </Button>
                </>
            ):(
                <>
                    <Button href={directionsUrl(booking.position)} className="w-full">
                        <LocationArrowFilled fontSize={20} aria-hidden="true"/>
                        {strings.bookings.navigate}
                    </Button>
                    {variant==="upcoming"&&(canCancel(booking)?(
                        <>
                            <Button variant="text" onClick={()=>setSheet(true)}>{t.cancel}</Button>
                            <p className="text-center text-label-sm leading-4.5 font-medium text-ink-muted">{t.freeUntil.replace("{time}",freeCancelUntil(booking))}</p>
                        </>
                    ):(
                        <p className="pt-2 text-center text-label-sm leading-4.5 font-medium text-ink-muted">{t.freeWas.replace("{time}",freeCancelUntil(booking))}</p>
                    ))}
                </>
            )}
            {sheet&&<CancelSheet booking={booking} onClose={()=>setSheet(false)}/>}
        </div>
    )
}

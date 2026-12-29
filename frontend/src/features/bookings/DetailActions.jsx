import { InfoRegular, LocationArrowFilled } from "@fluentui/react-icons";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { canRebook } from "../../api/bookings";
import Button from "../../components/Button";
import { freeCancelText } from "../../lib/freeCancel";
import { directionsUrl } from "../../lib/mapsLink";
import { strings } from "../../lib/strings";
import CancelSheet from "./CancelSheet";
import { NOW } from "./bookingTimes";

const t=strings.bookings.detail

// The sticky bar of the reservation detail, per variant:
// live: Navigovať. upcoming: Navigovať, "Stornovať rezerváciu" and the free-cancellation line. completed: Rezervovať znova.
// After the free-cancellation deadline the cancel button is removed (not disabled) and a line says so.
export default function DetailActions({booking,variant}){
    const navigate=useNavigate()
    const [sheet,setSheet]=useState(false)
    const [unavailable,setUnavailable]=useState(false)
    const freeText=freeCancelText(booking.starts_at,NOW)

    // Opens 2b for the same spot with the vehicle preselected. 2b starts from its own default term, never the old one.
    const rebook=()=>{
        if(!canRebook(booking.spot_id)){
            setUnavailable(true)
            return
        }
        navigate("/spots/"+booking.spot_id+"/book",{state:{vehiclePlate:booking.vehicle.plate}})
    }

    return(
        <div className="flex-none border-t border-border bg-surface pb-safe-bottom">
            <div className="flex flex-col gap-1 px-4 pt-3 pb-6">
                {variant==="completed"?(
                    <>
                        {unavailable&&<p role="alert" className="mb-2 rounded-md bg-danger-surface p-4 text-body-sm">{t.rebookUnavailable}</p>}
                        <Button onClick={rebook}>{t.rebook}</Button>
                    </>
                ):(
                    <>
                        <Button href={directionsUrl(booking.position)} className="w-full">
                            <LocationArrowFilled fontSize={20} aria-hidden="true"/>
                            {strings.bookings.navigate}
                        </Button>
                        {variant==="upcoming"&&(freeText?(
                            <>
                                <Button variant="text" onClick={()=>setSheet(true)}>{t.cancel}</Button>
                                <p className="text-center text-label-sm leading-4.5 font-medium text-ink-muted">{freeText}</p>
                            </>
                        ):(
                            <p className="flex items-center justify-center gap-2 pt-2 text-label-sm leading-4.5 font-medium text-ink-muted">
                                <InfoRegular fontSize={16} aria-hidden="true" className="shrink-0"/>
                                {strings.common.noFreeCancel}
                            </p>
                        ))}
                    </>
                )}
            </div>
            {sheet&&<CancelSheet booking={booking} onClose={()=>setSheet(false)}/>}
        </div>
    )
}

import { LockClosedRegular, LocationArrowFilled } from "@fluentui/react-icons";
import { useNavigate } from "react-router-dom";

import Button from "../../components/Button";
import { strings } from "../../lib/strings";
import { formatTermLine } from "../booking/bookingFormat";

const t=strings.booked

// "Dnes 17:00 – 18:00" from the two ISO times of the reservation (minutes since midnight in Košice).
const minutesOf=(iso)=>+iso.slice(11,13)*60+ +iso.slice(14,16)

// The booking card at the bottom of the map after payment (mockup 2e). Everything here comes from the reservation:
// the exact address, the position for the navigation and the entry code, which is null until the server releases it.
export default function BookedCard({reservation}){
    const navigate=useNavigate()
    const {address,position,entry_code:code,starts_at:start,ends_at:end}=reservation
    const endMin=minutesOf(end)+(end.slice(0,10)>start.slice(0,10)?1440:0)
    // Google Maps wants "latitude,longitude"; our positions are [longitude, latitude].
    const url="https://www.google.com/maps/dir/?api=1&destination="+position[1]+","+position[0]+"&travelmode=driving"

    return(
        <article className="pointer-events-auto relative mx-3 flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 shadow-map">
            <div className={code?"pr-30":""}>
                <h2 className="text-num-photo">{address}</h2>
                <p className="tnum text-body-sm text-ink-muted">{formatTermLine(start.slice(0,10),minutesOf(start),endMin)}</p>
            </div>
            {code&&(
                <span aria-label={t.code+" "+code} className="tnum absolute top-4 right-4 flex h-12 items-center gap-2 rounded-full bg-surface-muted px-3.5 text-title tracking-widest">
                    <LockClosedRegular fontSize={18} aria-hidden="true" className="text-ink-muted"/>
                    {code}
                </span>
            )}
            {/* The link opens Google Maps in a new tab; this tab goes back to the normal map. */}
            <Button href={url} onClick={()=>navigate("/map",{replace:true})}>
                <LocationArrowFilled fontSize={20} aria-hidden="true"/>
                {t.navigate}
            </Button>
        </article>
    )
}

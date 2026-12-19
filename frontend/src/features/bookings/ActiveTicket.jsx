import { LocationArrowFilled } from "@fluentui/react-icons";
import { Link } from "react-router-dom";

import { directionsUrl } from "../../lib/mapsLink";
import { formatTime } from "../../lib/formatDate";
import { strings } from "../../lib/strings";
import { NOW } from "./bookingTimes";

const t=strings.bookings
const RING=2*Math.PI*25 // circumference of the ring (radius 25), the length the arc is measured against

// A semicircular notch on one side, cut with a mask. Tailwind has no utility for it, so it is a style object (no colours:
// the mask only reads transparency). 11px is the notch radius, the extra half pixel softens the edge.
const notch=(y)=>({
    maskImage:"radial-gradient(circle at 0 "+y+", transparent 11px, black 11.5px), radial-gradient(circle at 100% "+y+", transparent 11px, black 11.5px)",
    maskComposite:"intersect",
})

// The ticket of the reservation in progress (mockup 3a). The remaining time and the ring come from the same moment.
// The code row shows only what the server released: `entry_code` is null before that, and then nothing is drawn.
export default function ActiveTicket({booking}){
    const start=Date.parse(booking.starts_at)
    const end=Date.parse(booking.ends_at)
    // The arc is the share of the time that is left (the mockup draws about 61 % at 1:49 of 3 h).
    const remaining=Math.min(1,Math.max(0,(end-Date.parse(NOW))/(end-start)))
    const left=Math.max(0,Math.floor((end-Date.parse(NOW))/60000))

    return(
        <div className="relative flex-none drop-shadow-ticket">
            <article style={notch("100%")} className="overflow-hidden rounded-t-photo bg-ink text-on-ink">
                <div className="relative h-32">
                    <img src={booking.photos[0]} alt="" className="size-full object-cover"/>
                    <div aria-hidden="true" className="absolute inset-0 bg-linear-to-b from-transparent from-30% to-ink"/>
                    <span className="absolute top-3.5 left-3.5 flex h-7 items-center gap-1.5 rounded-full bg-chip-on-photo px-2.5 text-caption font-bold">
                        <span aria-hidden="true" className="size-2 rounded-full bg-success-on-dark"/>
                        {t.live}
                    </span>
                </div>
                <div className="flex flex-col gap-4 px-5 pb-4.5">
                    <div>
                        <h2 className="text-title-section tracking-name">{booking.spot_name}</h2>
                        <p className="text-body-sm text-ink-on-dark">{booking.district+", "+strings.map.city}</p>
                    </div>
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="tnum text-num-ticket tracking-hero">{Math.floor(left/60)+":"+String(left%60).padStart(2,"0")}</p>
                            <p className="text-label-sm leading-4.5 font-medium text-ink-on-dark">{t.remaining+" · "+t.until+" "+formatTime(booking.ends_at)}</p>
                        </div>
                        <svg aria-hidden="true" width="60" height="60" viewBox="0 0 60 60" className="shrink-0">
                            <circle cx="30" cy="30" r="25" fill="none" strokeWidth="6" className="stroke-line-on-dark"/>
                            <circle cx="30" cy="30" r="25" fill="none" strokeWidth="6" strokeLinecap="round" strokeDasharray={remaining*RING+" "+RING} transform="rotate(-90 30 30)" className="stroke-accent"/>
                        </svg>
                    </div>
                </div>
            </article>
            <div style={notch("0")} className="pointer-events-none relative z-10 flex items-center justify-between rounded-b-photo bg-ink px-5 py-4.5 text-on-ink">
                <span aria-hidden="true" className="absolute inset-x-5 top-0 border-t-2 border-dashed border-line-on-dark"/>
                {booking.entry_code?(
                    <div>
                        <p className="text-micro tracking-micro text-ink-on-dark">{t.code}</p>
                        <p className="tnum text-display tracking-code">{booking.entry_code}</p>
                    </div>
                ):<span/>}
                <a
                    href={directionsUrl(booking.position)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t.navigate}
                    className="pointer-events-auto flex size-14 items-center justify-center rounded-full bg-accent text-on-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-ink"
                >
                    <LocationArrowFilled fontSize={24} aria-hidden="true"/>
                </a>
            </div>
            {/* Last child, so it covers the whole ticket and opens the detail; the bottom part is above it but lets clicks through (pointer-events-none), except the Navigovať link, so that never opens the detail. */}
            <Link to={"/bookings/"+booking.id} aria-label={booking.spot_name+", "+t.showDetail} className="absolute inset-0 rounded-photo focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-ink"/>
        </div>
    )
}

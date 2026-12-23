import { CalendarLtrRegular, CallRegular, ChatRegular } from "@fluentui/react-icons";

import Avatar from "../../components/Avatar";
import { formatDay, formatTime } from "../../lib/formatDate";
import { formatAmount } from "../../lib/formatPrice";
import { strings } from "../../lib/strings";
import { NOW } from "../bookings/bookingTimes";
import { formatArea } from "../spots/spotFormat";
import { notch, RING } from "../bookings/ticketShape";

const t=strings.owner.reservation

function Heading({children}){
    return <h2 className="mt-3 text-segment font-bold text-ink-soft">{children}</h2>
}

// Time as "2:49", from a number of minutes.
const clock=(minutes)=>Math.floor(minutes/60)+":"+String(minutes%60).padStart(2,"0")

// The dark ticket of the owner's reservation (mockups 4b and 4c): the photo with the status, the spot, the countdown and the owner's earnings.
// "live": time left until the end, with the ring. "upcoming": time left until the start, no ring. Same build as the ticket in Rezervácie.
function Ticket({reservation,variant}){
    const live=variant==="live"
    const start=Date.parse(reservation.starts_at)
    const end=Date.parse(reservation.ends_at)
    const now=Date.parse(NOW)
    const minutes=Math.max(0,Math.floor(((live?end:start)-now)/60000))
    const share=Math.min(1,Math.max(0,(end-now)/(end-start)))   // the part of the time that is left

    return(
        <div className="flex-none drop-shadow-ticket">
            <article style={notch("100%")} className="overflow-hidden rounded-t-photo bg-ink text-on-ink">
                <div className="relative h-30">
                    <img src={reservation.photos[0]} alt="" className="size-full object-cover"/>
                    <div aria-hidden="true" className="absolute inset-0 bg-linear-to-b from-transparent from-30% to-ink"/>
                    <span className="absolute top-3.5 left-3.5 flex h-7 items-center gap-1.5 rounded-full bg-chip-on-photo px-2.5 text-caption font-bold">
                        {live?<span aria-hidden="true" className="size-2 rounded-full bg-success-on-dark"/>:<CalendarLtrRegular fontSize={14} aria-hidden="true"/>}
                        {live?t.live:t.upcoming}
                    </span>
                </div>
                <div className="flex flex-col gap-3.5 px-5 pb-4.5">
                    <div>
                        <h2 className="text-title-section tracking-name">{reservation.spot_name}</h2>
                        <p className="text-body-sm text-ink-on-dark">{formatArea(reservation.address,reservation.city)}</p>
                    </div>
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="tnum text-num-ticket tracking-hero">{clock(minutes)+" "}<span className="text-title-section tracking-normal">h</span></p>
                            <p className="text-label-sm leading-4.5 font-medium text-ink-on-dark">
                                {live?t.remaining+" · "+strings.owner.until+" "+formatTime(reservation.ends_at):t.toStart+" · "+formatDay(reservation.starts_at,NOW)+" "+formatTime(reservation.starts_at)}
                            </p>
                        </div>
                        {live&&(
                            <svg aria-hidden="true" width="60" height="60" viewBox="0 0 60 60" className="shrink-0">
                                <circle cx="30" cy="30" r="25" fill="none" strokeWidth="6" className="stroke-line-on-dark"/>
                                <circle cx="30" cy="30" r="25" fill="none" strokeWidth="6" strokeLinecap="round" strokeDasharray={share*RING+" "+RING} transform="rotate(-90 30 30)" className="stroke-accent"/>
                            </svg>
                        )}
                    </div>
                </div>
            </article>
            <div style={notch("0")} className="relative flex items-center justify-between rounded-b-photo bg-ink px-5 py-4 text-on-ink">
                <span aria-hidden="true" className="absolute inset-x-5 top-0 border-t-2 border-dashed border-line-on-dark"/>
                <span className="text-label text-ink-on-dark">{t.earnings}</span>
                <span className="tnum flex items-baseline gap-0.75">
                    <span className="text-num-lg font-extrabold">{formatAmount(reservation.earnings)}</span>
                    <span className="text-body-sm font-bold text-ink-on-dark">€</span>
                </span>
            </div>
        </div>
    )
}

const roundButton="press flex size-touch shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"

// Detail of a reservation for the owner: one screen, two variants by status (4b in progress, 4c upcoming).
// The owner sees the vehicle and the customer's first name and phone, never the customer's other data (specification 9a).
export default function OwnerReservationDetail({reservation,variant}){
    const {vehicle,customer}=reservation
    return(
        <div className="flex flex-col gap-2.5 p-4">
            <Ticket reservation={reservation} variant={variant}/>

            <Heading>{t.vehicle}</Heading>
            <div className="flex h-23 gap-3.5 overflow-hidden rounded-lg border border-border bg-surface shadow-map">
                <img src={vehicle.photo} alt={vehicle.name} className="w-30 shrink-0 object-cover"/>
                <div className="flex min-w-0 flex-1 flex-col items-start justify-center gap-1.5">
                    <p className="truncate text-subhead font-bold">{vehicle.name}</p>
                    <p className="flex items-center gap-2 text-label-sm">
                        <span className="font-bold tracking-plate whitespace-nowrap">{vehicle.plate}</span>
                        <span className="text-ink-muted">{vehicle.color}</span>
                    </p>
                </div>
            </div>

            <Heading>{t.customer}</Heading>
            <section className="flex items-center gap-3 rounded-lg border border-border bg-surface py-3.5 pr-3.5 pl-4 shadow-map">
                <Avatar size={44}/>
                <div className="flex min-w-0 flex-1 flex-col">
                    <p className="truncate text-subhead font-bold">{customer.first_name}</p>
                    <p className="tnum text-body-sm text-ink-muted">{customer.phone}</p>
                </div>
                <a href={"sms:"+customer.phone.replaceAll(" ","")} aria-label={t.sms} className={roundButton+" bg-surface-muted"}>
                    <ChatRegular fontSize={20} aria-hidden="true"/>
                </a>
                <a href={"tel:"+customer.phone.replaceAll(" ","")} aria-label={t.call} className={roundButton+" bg-accent text-on-accent"}>
                    <CallRegular fontSize={20} aria-hidden="true"/>
                </a>
            </section>
        </div>
    )
}

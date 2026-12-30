import { CallFilled, ChatRegular } from "@fluentui/react-icons";

import { getNow } from "../../api/clock";
import Avatar from "../../components/Avatar";
import BottomSheet from "../../components/BottomSheet";
import CarFrontIcon from "../../components/CarFrontIcon";
import { reservationState } from "../../lib/dayAxis";
import { dayDiff, formatDuration, formatRemaining, formatTimeRange, localDate } from "../../lib/formatDate";
import { formatPrice } from "../../lib/formatPrice";
import { strings } from "../../lib/strings";
import { dayWord, formatDayDate } from "../booking/bookingFormat";
import { shortName } from "./ownerFormat";

const t=strings.owner.reservation
const round="press flex size-touch shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"

// "Prebieha, zostáva 1 h 19 min", "Dokončená, 1 h 30 min", "Začína o 3 h 49 min" or "Zajtra, 1 h".
function stateLine({starts_at,ends_at},state,now){
    const length=formatDuration((Date.parse(ends_at)-Date.parse(starts_at))/60000)
    if(state==="live") return t.remaining.replace("{time}",formatRemaining(ends_at,now))
    if(state==="done") return t.done+", "+length
    const date=localDate(starts_at)
    const diff=dayDiff(starts_at,now)
    if(diff===0) return t.startsIn.replace("{time}",formatRemaining(starts_at,now))
    return (diff===1?dayWord(date):formatDayDate(date))+", "+length
}

// The reservation opened from the timeline (mockups 4c, 4e).
export default function ReservationSheet({reservation,onClose}){
    const {starts_at,ends_at,earnings,customer,vehicle}=reservation
    const now=getNow()
    const state=reservationState(reservation,now)
    const time=formatTimeRange(starts_at,ends_at)
    const number=customer.phone?.replaceAll(" ","")

    return(
        <BottomSheet handle ariaLabel={t.name+" "+time} onClose={onClose}>
            <p className="flex items-center gap-1.75 text-label text-ink-muted">
                {state==="live"&&<span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-success-on-dark"/>}
                {stateLine(reservation,state,now)}
            </p>
            <h2 className="tnum text-num-hero font-extrabold tracking-hero whitespace-nowrap">{time}</h2>
            <div className="mt-4 flex items-center justify-between border-t border-border py-3.5">
                <span className="text-label text-ink-muted">{t.earnings}</span>
                <span className="tnum text-num-md font-extrabold">{formatPrice(earnings)}</span>
            </div>
            <div className="flex items-center gap-3 border-t border-border pt-3.5 pb-4">
                <Avatar size={44} firstName={customer.first_name} lastName={customer.last_initial} color={customer.avatar_color}/>
                <div className="min-w-0 flex-1">
                    <p className="truncate text-subhead font-bold">{shortName(customer)}</p>
                    <p className="tnum text-body-sm text-ink-muted">{customer.phone??t.noPhone}</p>
                </div>
                {number&&(
                    <>
                        <a href={"sms:"+number} aria-label={t.sms} className={round+" bg-surface-button"}>
                            <ChatRegular fontSize={20} aria-hidden="true"/>
                        </a>
                        <a href={"tel:"+number} aria-label={t.call} className={round+" bg-accent text-on-accent"}>
                            <CallFilled fontSize={20} aria-hidden="true"/>
                        </a>
                    </>
                )}
            </div>
            <div className="flex h-21 gap-3.5 overflow-hidden rounded-lg bg-surface-muted">
                {vehicle.photo?<img src={vehicle.photo} alt="" className="w-30 shrink-0 object-cover"/>:(
                    <span className="flex w-30 shrink-0 items-center justify-center bg-surface-sunken text-ink-secondary">
                        <CarFrontIcon fontSize={32}/>
                    </span>
                )}
                <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5">
                    <p className="truncate text-subhead font-bold">{vehicle.name}</p>
                    <p className="flex items-center gap-2 text-label-sm">
                        <span className="font-bold tracking-plate whitespace-nowrap">{vehicle.plate}</span>
                        <span className="text-ink-muted">{vehicle.color}</span>
                    </p>
                </div>
            </div>
            {/* No action yet: the report flow (specification, section 37) does not exist. */}
            {state==="done"&&<button type="button" className="press mt-3 h-12 w-full rounded-full bg-surface-button text-body-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">{t.reportOvertime}</button>}
        </BottomSheet>
    )
}

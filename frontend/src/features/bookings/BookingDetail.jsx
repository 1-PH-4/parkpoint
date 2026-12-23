import { BookmarkFilled, BookmarkRegular, LockClosedRegular, NumberSymbolRegular, CalendarLtrRegular, PaymentRegular, VehicleCarProfileRegular } from "@fluentui/react-icons";

import useSavedSpots from "../../hooks/useSavedSpots";
import { formatAmount } from "../../lib/formatPrice";
import { strings } from "../../lib/strings";
import PhotoSwiper from "../spots/PhotoSwiper";
import DetailActions from "./DetailActions";
import { detailTerm, detailVariant } from "./bookingTimes";

const t=strings.bookings.detail

function Row({icon:Icon,label,children}){
    return(
        <div className="flex min-h-13 items-center gap-3 border-b border-border last:border-b-0">
            <Icon fontSize={20} aria-hidden="true" className="shrink-0 text-ink-muted"/>
            <span className="flex-1 text-body">{label}</span>
            {children}
        </div>
    )
}

// Entry code block. With the code (released by the server): the code (3e).
// Without it, on an upcoming reservation: a lock row saying when it appears (14a). A completed reservation has no code block.
function CodeBlock({code,variant}){
    if(code){
        return(
            <section aria-label={t.codeSection} className="border-y border-border bg-surface px-5 py-4">
                <p className="text-micro tracking-micro text-ink-soft">{t.entryCode}</p>
                <p className="tnum text-display tracking-code">{code}</p>
            </section>
        )
    }
    if(variant!=="upcoming") return null
    return(
        <section aria-label={t.codeSection} className="flex items-center gap-3 border-y border-border bg-surface px-5 py-4">
            <LockClosedRegular fontSize={20} aria-hidden="true" className="shrink-0 text-ink-muted"/>
            <div className="flex flex-col gap-0.5">
                <p className="text-micro tracking-micro text-ink-soft">{t.entryCode}</p>
                <p className="text-body-strong">{t.codeLocked}</p>
            </div>
        </section>
    )
}

// Detail of a reservation: one screen, three variants by status (mockups 3e in progress, 14a upcoming, 14b completed).
// The exact address is allowed because the reservation is paid. Address, position and code come only from the reservation.
export default function BookingDetail({booking}){
    const variant=detailVariant(booking)
    // The same bookmark as on the spot detail: it saves the spot of this reservation into the shared list (Rezervácie, Uložené).
    const {isSaved,toggle}=useSavedSpots()
    const saved=isSaved(booking.spot_id)
    return(
        <div className="flex h-full flex-col">
            <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pb-4">
                <article className="flex-none bg-ink text-on-ink">
                    <div className="relative">
                        <PhotoSwiper spot={{name:booking.spot_name,photos:booking.photos}}/>
                        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-photo-fade"/>
                        <button
                            type="button"
                            aria-label={saved?strings.spotDetail.saved:strings.spotDetail.save}
                            aria-pressed={saved}
                            onClick={()=>toggle(booking.spot_id)}
                            className={"press absolute top-3 right-3 flex size-10 items-center justify-center rounded-full bg-surface "+(saved?"text-accent":"text-ink")+" before:absolute before:-inset-0.5 before:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"}
                        >
                            {saved?<BookmarkFilled fontSize={20} aria-hidden="true"/>:<BookmarkRegular fontSize={20} aria-hidden="true"/>}
                        </button>
                        <div className="pointer-events-none absolute inset-x-5 bottom-4 flex flex-col gap-0.5">
                            <h2 className="text-title font-extrabold tracking-name">{booking.spot_name}</h2>
                            <p className="text-body-sm text-on-photo-muted">{booking.address}</p>
                        </div>
                    </div>
                </article>

                <section aria-label={t.groupLabel} className="border-y border-border bg-surface px-5">
                    <Row icon={NumberSymbolRegular} label={t.number}><span className="tnum text-body-strong">{booking.reference}</span></Row>
                    <Row icon={CalendarLtrRegular} label={t.term}><span className="tnum text-body-strong whitespace-nowrap">{detailTerm(booking,variant)}</span></Row>
                    <Row icon={VehicleCarProfileRegular} label={t.vehicle}>
                        <span className="flex flex-col items-end gap-1 py-2.5">
                            <span className="text-subhead">{booking.vehicle.name}</span>
                            <span className="shrink-0 text-body-sm font-bold tracking-plate whitespace-nowrap">{booking.vehicle.plate}</span>
                        </span>
                    </Row>
                    <Row icon={PaymentRegular} label={t.paid}>
                        <span className="flex items-baseline gap-0.75">
                            <span className="tnum text-num-card font-extrabold">{formatAmount(booking.amount)}</span>
                            <span className="text-body-sm font-semibold text-ink-muted">€</span>
                        </span>
                    </Row>
                </section>

                {booking.description&&( // optional: no empty block when the owner wrote none
                    <section className="flex flex-col gap-1.5 border-y border-border bg-surface px-5 py-4">
                        <h3 className="text-heading">{t.description}</h3>
                        <p className="text-body text-ink-muted">{booking.description}</p>
                    </section>
                )}

                <CodeBlock code={booking.entry_code} variant={variant}/>
            </div>
            <DetailActions booking={booking} variant={variant}/>
        </div>
    )
}

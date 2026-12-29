import { LockClosedRegular, NumberSymbolRegular, CalendarLtrRegular, PaymentRegular } from "@fluentui/react-icons";
import BookmarkButton from "../../components/BookmarkButton";
import CarFrontIcon from "../../components/CarFrontIcon";

import useSavedSpots from "../../hooks/useSavedSpots";
import { formatAmount } from "../../lib/formatPrice";
import { strings } from "../../lib/strings";
import PhotoScreen from "../spots/PhotoScreen";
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

// Entry code block under the photo. With the code (released by the server): the code (3e). Without it, on an upcoming
// reservation: a lock and when it appears (14a). A completed reservation has no block.
function CodeBlock({code,variant}){
    if(!code&&variant!=="upcoming") return null
    return(
        <section aria-label={t.codeSection} className="mx-4 mt-4 flex min-h-18 items-center gap-3 rounded-lg bg-surface-muted px-4">
            {!code&&<LockClosedRegular fontSize={20} aria-hidden="true" className="shrink-0"/>}
            <div className={code?"flex flex-1 items-center justify-between gap-3":""}>
                <h2 className="text-heading">{t.codeSection}</h2>
                {code
                    ?<p className="tnum -mr-1.5 text-code tracking-code-block">{code}</p>
                    :<p className="text-body-sm text-ink-secondary">{t.codeLocked}</p>}
            </div>
        </section>
    )
}

// Detail of a reservation: one screen, three variants by status (mockups 3e in progress, 14a upcoming, 14b completed).
// The exact address is allowed because the reservation is paid. Address, position and code come only from the reservation.
export default function BookingDetail({booking,onBack}){
    const variant=detailVariant(booking)
    // The same bookmark as on the spot detail: it saves the spot of this reservation into the shared list (Rezervácie, Uložené).
    const {isSaved,toggle}=useSavedSpots()
    const saved=isSaved(booking.spot_id)
    return(
        <div className="flex h-full flex-col">
            <PhotoScreen
                title={t.title}
                onBack={onBack}
                name={booking.spot_name}
                line={booking.address}
                photos={booking.photos}
                overlay={<BookmarkButton saved={saved} pressed={saved} label={saved?strings.spotDetail.saved:strings.spotDetail.save} onClick={()=>toggle(booking.spot_id)}/>}
            >
                <CodeBlock code={booking.entry_code} variant={variant}/>

                <section aria-label={t.groupLabel} className="px-5 pt-2">
                    <Row icon={NumberSymbolRegular} label={t.number}><span className="tnum text-body-strong">{booking.reference}</span></Row>
                    <Row icon={CalendarLtrRegular} label={t.term}><span className="tnum text-body-strong whitespace-nowrap">{detailTerm(booking,variant)}</span></Row>
                    <Row icon={CarFrontIcon} label={t.vehicle}>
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
                    <section className="px-5 pt-5">
                        <h2 className="text-heading">{t.description}</h2>
                        <p className="mt-1 text-button-sm leading-5.5 font-medium text-ink-muted">{booking.description}</p>
                    </section>
                )}
            </PhotoScreen>
            <DetailActions booking={booking} variant={variant}/>
        </div>
    )
}

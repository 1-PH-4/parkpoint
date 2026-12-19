import { CalendarCancelRegular } from "@fluentui/react-icons";
import { useRef, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";

import { bookableEnds, bookableStarts, getBusyRanges, toTime } from "../../api/availability";
import { MOCK_NOW } from "../../api/mock/now";
import Button from "../../components/Button";
import DatePicker from "../../components/DatePicker";
import DetailHeader from "../../components/DetailHeader";
import OfflineBanner from "../../components/OfflineBanner";
import PickerWindow from "../../components/PickerWindow";
import useBack from "../../hooks/useBack";
import { localDate } from "../../lib/formatDate";
import { strings } from "../../lib/strings";
import { formatSheetDate, formatTermDate } from "./bookingFormat";
import StickyBar from "./StickyBar";
import TermField from "./TermField";
import TimeGridSheet from "./TimeGridSheet";
import VehicleSection from "./VehicleSection";

const t=strings.booking

// Rezervovať (2b): date, start, end and the vehicle. Only free times are offered, so the end is always after the start.
export default function BookingForm(){
    const {spot,booking,vehicles,online}=useOutletContext()
    const {term,intervals,taken,price}=booking
    const navigate=useNavigate()
    const goBack=useBack("/spots/"+spot.id)
    const [open,setOpen]=useState(null) // "from" | "to" (the sheets)
    const [dateState,setDateState]=useState("closed") // "closed" | "open" | "closing": the date window stays mounted while it plays out
    const dateField=useRef(null)

    const closeDate=()=>{
        setDateState("closing")
        dateField.current?.focus()
    }

    const header=<DetailHeader title={t.title} onBack={goBack}/>

    if(!term){
        return(
            <div className="flex h-full flex-col bg-surface-muted">
                {header}
                <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center">
                    <span className="flex size-18 items-center justify-center rounded-full bg-surface-sunken text-ink-muted">
                        <CalendarCancelRegular fontSize={32} aria-hidden="true"/>
                    </span>
                    <p className="max-w-65 text-heading">{t.noFreeDate}</p>
                    <p className="text-body-sm text-ink-muted">{t.noFreeDateHint}</p>
                </div>
            </div>
        )
    }

    const ready=online&&vehicles.status==="ready"
    return(
        <div className="relative flex h-full flex-col bg-surface-muted">
            {header}
            {!online&&<OfflineBanner>{t.offline}</OfflineBanner>}
            <main className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 pt-3 pb-4">
                <section className="flex flex-col gap-3">
                    <h2 className="text-heading">{t.term}</h2>
                    <div className="relative">
                        <TermField label={t.date} value={formatTermDate(term.date)} open={dateState==="open"} fieldRef={dateField} onClick={()=>setDateState(dateState==="open"?"closing":"open")}/>
                        {dateState!=="closed"&&(
                            <PickerWindow label={t.datePicker} onClose={closeDate} closing={dateState==="closing"} onExited={()=>setDateState("closed")}>
                                <DatePicker
                                    bare
                                    value={term.date}
                                    today={localDate(MOCK_NOW)}
                                    dayState={booking.dayState}
                                    onChange={(date)=>{booking.setDate(date);closeDate()}}
                                />
                                <p className="mt-2 pl-3 text-caption text-ink-muted">{t.dateHint}</p>
                            </PickerWindow>
                        )}
                    </div>
                    <div className="flex gap-3">
                        <TermField label={t.from} value={toTime(term.from)} error={taken} haspopup="dialog" onClick={()=>setOpen("from")}/>
                        <TermField label={t.to} value={toTime(term.to)} error={taken} haspopup="dialog" onClick={()=>setOpen("to")}/>
                    </div>
                    {taken&&<p role="alert" className="text-body-sm">{t.taken}</p>}
                </section>
                <VehicleSection vehicles={vehicles}/>
            </main>
            <StickyBar amount={price.base}>
                <Button disabled={!ready} onClick={()=>navigate("/spots/"+spot.id+"/book/summary")}>{t.continue}</Button>
            </StickyBar>

            {open==="from"&&(
                <TimeGridSheet
                    title={t.startTitle}
                    subtitle={formatSheetDate(term.date)}
                    options={bookableStarts(intervals)}
                    value={term.from}
                    busy={getBusyRanges(spot,term.date)}
                    onConfirm={booking.setFrom}
                    onClose={()=>setOpen(null)}
                />
            )}
            {open==="to"&&(
                <TimeGridSheet
                    title={t.endTitle}
                    subtitle={t.startSubtitle+" "+toTime(term.from)}
                    options={bookableEnds(intervals,term.from)}
                    value={term.to}
                    busy={getBusyRanges(spot,term.date)}
                    onConfirm={booking.setTo}
                    onClose={()=>setOpen(null)}
                />
            )}
        </div>
    )
}

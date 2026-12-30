import { Link } from "react-router-dom";

import { formatPrice } from "../../lib/formatPrice";
import { localDate } from "../../lib/formatDate";
import { strings } from "../../lib/strings";
import { formatHours } from "../booking/bookingFormat";
import { dayNumber, durationHours, weekdayShort } from "./bookingTimes";

const t=strings.bookings

// A cancelled reservation has no detail screen in the mockup, so its row is not a link.
// Past reservations as a timeline (mockup 3c): a month heading, then one row per visit, newest first. Rows are not cards.
// The line of the timeline runs through the rows of one month: it starts at the dot of the first row and ends at the dot of the last.
function Row({booking,position}){
    const cancelled=booking.status==="cancelled"
    // position: "only" (no line), "first" (line below the dot), "middle" (the whole height), "last" (line above the dot)
    const line={
        first:"top-7 bottom-0",
        middle:"inset-y-0",
        last:"top-0 h-7",
    }[position]

    const Tag=cancelled?"div":Link
    const target=cancelled?{}:{to:"/bookings/"+booking.id}
    return(
        <Tag {...target} className={(cancelled?"":"rounded-md active:bg-surface-sunken ")+"flex items-stretch gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"}>
            <span className="w-8.5 shrink-0 pt-3 text-right">
                <span className={"tnum block text-num-md font-extrabold "+(cancelled?"text-ink-soft":"")}>{dayNumber(booking.starts_at)}</span>
                <span className="block text-caption text-ink-soft">{weekdayShort(booking.starts_at)}</span>
            </span>
            <span aria-hidden="true" className="relative w-3.5 shrink-0">
                {line&&<span className={"absolute left-1/2 -ml-px w-0.5 bg-border "+line}/>}
                <span className={"absolute top-5.25 left-0 size-3.5 rounded-full border-2 "+(cancelled?"border-ink-placeholder bg-history-ground":"border-ink bg-ink")}/>
            </span>
            <span className="flex min-w-0 flex-1 items-center gap-3 pt-2 pb-3.5">
                <img src={booking.photos[0]} alt="" className={"size-13 shrink-0 rounded-thumb object-cover "+(cancelled?"opacity-55 grayscale":"")}/>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className={"truncate text-button-sm font-bold "+(cancelled?"text-ink-soft line-through":"")}>{booking.spot_name}</span>
                    <span className="tnum text-label-sm leading-4.5 font-medium text-ink-soft">
                        {cancelled?t.cancelledRefunded:formatHours(durationHours(booking))+" h · "+formatPrice(booking.amount)}
                    </span>
                </span>
            </span>
        </Tag>
    )
}

export default function HistoryTimeline({bookings}){
    // Newest first, then grouped by month ("2026-12") in that order.
    const sorted=[...bookings].sort((a,b)=>Date.parse(b.starts_at)-Date.parse(a.starts_at))
    const months=[]
    for(const booking of sorted){
        const key=localDate(booking.starts_at).slice(0,7)
        const last=months[months.length-1]
        if(last?.key===key) last.items.push(booking)
        else months.push({key,items:[booking]})
    }

    return(
        <div className="flex flex-col gap-1.5 p-4">
            {months.map((month,m)=>(
                <section key={month.key} aria-labelledby={"month-"+month.key} className={"flex flex-col gap-1.5 "+(m>0?"mt-4":"")}>
                    <h2 id={"month-"+month.key} className="mb-1 text-title-section tracking-section">{strings.dates.months[+month.key.slice(5)-1]}</h2>
                    {month.items.map((booking,i)=>{
                        const only=month.items.length===1
                        const position=only?"only":i===0?"first":i===month.items.length-1?"last":"middle"
                        return <Row key={booking.id} booking={booking} position={position}/>
                    })}
                </section>
            ))}
        </div>
    )
}

import { APP_NOW } from "../../api/clock";
import { dayDiff, formatShortDate, localIso } from "../../lib/formatDate";
import { strings } from "../../lib/strings";
import { dayWord } from "../booking/bookingFormat";
import DayAxis from "./DayAxis";
import { countText } from "./ownerFormat";

// "Dnes", "Zajtra", "Včera", otherwise "Štvrtok 17. 12."
function title(date){
    const noon=localIso(date,720)
    const diff=dayDiff(noon,APP_NOW)
    if(diff===-1) return strings.dates.yesterdayCap
    return diff===0||diff===1?dayWord(date):dayWord(date)+" "+formatShortDate(noon)
}

// The scrolling part under the header: the day's name, the number of reservations and the axis, or that the spot is closed.
export default function DayTimeline({date,segments,items,onOpen}){
    return(
        <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto pt-4 pr-4 pb-7 pl-3 motion-safe:animate-fade-up">
            <div className="flex items-baseline justify-between pb-4.5 pl-1">
                <h2 className="text-heading">{title(date)}</h2>
                {segments.length>0&&<span className="text-body-sm text-ink-secondary">{countText(items.length)}</span>}
            </div>
            {segments.length===0
                ?<p className="px-1 text-body text-ink-secondary">{strings.owner.timeline.closed}</p>
                :<DayAxis segments={segments} items={items} onOpen={onOpen}/>}
        </div>
    )
}

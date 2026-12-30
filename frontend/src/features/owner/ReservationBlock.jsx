import { formatShortDate, formatTimeRange } from "../../lib/formatDate";
import { formatPrice } from "../../lib/formatPrice";
import { strings } from "../../lib/strings";
import { shortName } from "./ownerFormat";

const t=strings.owner.reservation
const look={done:"bg-booking-done text-ink-muted",live:"bg-ink-fill text-on-ink",next:"bg-booking-next text-ink"}

// One reservation on the timeline. `carried`: it started the day before, so the top is flat and the start date stands where
// the income would. A low block shows less; its tap area is stretched to at least 44px (the ::after), which is why
// the overflow is clipped on the inner box and not on the button.
export default function ReservationBlock({reservation,state,carried,top,height,onOpen}){
    const {starts_at,ends_at,earnings,customer,vehicle}=reservation
    const time=formatTimeRange(starts_at,ends_at)
    const side=carried?strings.owner.from+" "+formatShortDate(starts_at):formatPrice(earnings)
    const who=shortName(customer)+" · "+vehicle.plate
    const dot=state==="live"&&<span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-success-on-dark"/>

    return(
        <button
            type="button"
            onClick={onOpen}
            aria-label={[t.name+" "+time,t[state],who,side].join(", ")}
            // Inline: the position comes from the times.
            style={{top,height}}
            className={"press tnum absolute right-0 left-13 z-2 text-left whitespace-nowrap after:absolute after:inset-x-0 after:top-1/2 after:h-full after:min-h-touch after:-translate-y-1/2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink "+(carried?"rounded-b-sm ":"rounded-sm ")+look[state]}
        >
            <span className={"flex size-full flex-col overflow-hidden px-3.5 "+(height<40?"justify-center":height<56?"py-px":height<74?"py-0.5":"py-2.25")}>
                {height>=40&&<span className="flex items-center gap-1.5 text-label-sm leading-4.5">{dot}{t[state]}</span>}
                <span className="flex items-center justify-between gap-2 text-body-sm font-bold">
                    <span className="flex items-center gap-1.5">{height<40&&dot}{time}</span>
                    <span className="font-semibold">{side}</span>
                </span>
                {height>=60&&<span className="truncate text-label-sm leading-4.5 font-medium">{who}</span>}
            </span>
        </button>
    )
}

import { TicketDiagonalRegular } from "@fluentui/react-icons";
import { useNavigate } from "react-router-dom";

import Button from "../../components/Button";
import { strings } from "../../lib/strings";
import ActiveTicket from "./ActiveTicket";
import { EmptyState } from "./BookingStates";
import { isInProgress, isUpcoming } from "./bookingTimes";
import UpcomingStack from "./UpcomingStack";

const t=strings.bookings

// Aktuálne (mockup 3a/3b): the ticket of the reservation in progress, then the upcoming ones in time order.
// Without one in progress there is no ticket and "Nadchádzajúce" leads.
export default function CurrentTab({bookings}){
    const navigate=useNavigate()
    const live=bookings.find(isInProgress)
    const upcoming=bookings.filter(isUpcoming).sort((a,b)=>Date.parse(a.starts_at)-Date.parse(b.starts_at))

    if(!live&&upcoming.length===0){
        return(
            <EmptyState icon={TicketDiagonalRegular} title={t.emptyCurrent} hint={t.emptyCurrentHint}>
                <Button onClick={()=>navigate("/map")} className="px-7">{t.findParking}</Button>
            </EmptyState>
        )
    }
    return(
        <div className="flex flex-col gap-3 px-4 pt-5 pb-4">
            {live&&<ActiveTicket booking={live}/>}
            {upcoming.length>0&&<UpcomingStack bookings={upcoming}/>}
        </div>
    )
}

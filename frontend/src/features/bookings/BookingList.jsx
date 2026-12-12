import ActiveBookingCard from "./ActiveBookingCard";
import { HistoryCard, UpcomingCard } from "./BookingCard";

// One card per reservation, picked by its status. Cards stack with gap-3.
export default function BookingList({bookings}){
    return(
        <div className="flex flex-col gap-3">
            {bookings.map((booking)=>{
                if(booking.status==="active") return <ActiveBookingCard key={booking.id} booking={booking}/>
                if(booking.status==="upcoming") return <UpcomingCard key={booking.id} booking={booking}/>
                return <HistoryCard key={booking.id} booking={booking}/>
            })}
        </div>
    )
}

// Splits the reservations into the two lists of the screen.
// Aktívne: the one happening now, then the upcoming ones in time order.
// História: favourite spots first (the newest visit first), then the other past visits, newest first.
export function splitBookings(bookings){
    const byStart=(a,b)=>new Date(a.starts_at)-new Date(b.starts_at)
    const newestFirst=(a,b)=>byStart(b,a)
    const past=bookings.filter((b)=>b.status==="completed"||b.status==="cancelled")
    return {
        active:bookings.filter((b)=>b.status==="active"||b.status==="upcoming").sort(byStart),
        history:[
            ...past.filter((b)=>b.is_favorite).sort(newestFirst),
            ...past.filter((b)=>!b.is_favorite).sort(newestFirst),
        ],
    }
}

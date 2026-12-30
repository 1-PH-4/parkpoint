import { windowsOn } from "../../api/ownerAvailability";
import { daySegments, minutesFrom, touchesDay } from "../../lib/dayAxis";

const previous=(date)=>new Date(Date.parse(date+"T00:00:00Z")-86400000).toISOString().slice(0,10)

// What one date of a spot shows: {segments, items:[{reservation,from,to}], reserved}. `reservations` are those of the spot.
export function dayTimeline(calendar,reservations,date){
    const all=reservations.map((reservation)=>({reservation,from:minutesFrom(date,reservation.starts_at),to:minutesFrom(date,reservation.ends_at)}))
    const own=all.filter(({from,to})=>touchesDay([from,to]))
    const segments=daySegments(windowsOn(calendar,date),windowsOn(calendar,previous(date)),own.map(({from,to})=>[from,to]))
    // Also a reservation after midnight that lies in the part of today's window running into tomorrow.
    const items=all.filter(({from,to})=>segments.some(([a,b])=>from<b&&to>a))
    return{segments,items,reserved:own.length>0}
}

import { formatDay, formatTime } from "./formatDate";
import { strings } from "./strings";

// Free cancellation ends this long before the start (design.md). One constant, because the terms may still change it.
export const FREE_CANCEL_MS=60*60000

// "Zadarmo zrušíte do zajtra 07:00" with the exact time, or null from that time on (then it is no longer free).
export function freeCancelText(startIso,now){
    const deadline=new Date(Date.parse(startIso)-FREE_CANCEL_MS).toISOString()
    if(Date.parse(now)>=Date.parse(deadline)) return null
    const t=strings.common
    const day=formatDay(deadline,now)
    return (day===strings.dates.today?t.freeCancelToday:t.freeCancelDay.replace("{day}",day)).replace("{time}",formatTime(deadline))
}

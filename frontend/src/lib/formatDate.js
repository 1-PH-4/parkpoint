import { strings } from "./strings";

// Dates and times as design.md (Distance and time) writes them. Everything is read in Europe/Bratislava, DST included.
// `now` is always passed in (an ISO string), so these helpers never depend on the clock or on mock data.
const parts=new Intl.DateTimeFormat("en-GB",{
    timeZone:"Europe/Bratislava",year:"numeric",month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit",hourCycle:"h23",
})

function read(iso){
    const p=Object.fromEntries(parts.formatToParts(new Date(iso)).map((x)=>[x.type,x.value]))
    return {year:+p.year,month:+p.month,day:+p.day,hour:p.hour,minute:p.minute}
}

const dayNumber=({year,month,day})=>Date.UTC(year,month-1,day)/86400000

// Whole calendar days from `now` to `iso`: 0 = today, 1 = tomorrow, -1 = yesterday.
export function dayDiff(iso,now){
    return dayNumber(read(iso))-dayNumber(read(now))
}

// "08:00"
export function formatTime(iso){
    const t=read(iso)
    return t.hour+":"+t.minute
}

// "08:00 – 11:00"
export function formatTimeRange(startIso,endIso){
    return formatTime(startIso)+" – "+formatTime(endIso)
}

// "23. 11."
export function formatShortDate(iso){
    const t=read(iso)
    return t.day+". "+t.month+"."
}

// "18. 11. 2026"
export function formatDateWithYear(iso){
    return formatShortDate(iso)+" "+read(iso).year
}

// "2026-11-26": the calendar day in Košice, the format the date picker and the filter use.
export function localDate(iso){
    const t=read(iso)
    return t.year+"-"+String(t.month).padStart(2,"0")+"-"+String(t.day).padStart(2,"0")
}

// Minutes since midnight in Košice: "2026-12-14T07:00:00Z" -> 480. Works for any offset in the string (UTC or local),
// never by cutting the string, so backend times in UTC and in the local offset read the same.
export function minutesOfDay(iso){
    const t=read(iso)
    return +t.hour*60+ +t.minute
}

const offsetName=new Intl.DateTimeFormat("en-US",{timeZone:"Europe/Bratislava",timeZoneName:"longOffset"})
// "+01:00" in winter, "+02:00" in summer, at the given instant.
function offsetAt(ms){
    const name=offsetName.formatToParts(new Date(ms)).find((x)=>x.type==="timeZoneName").value // "GMT+01:00"
    return name==="GMT"?"+00:00":name.slice(3)
}

// The real length in minutes of a term on `date` from `from` to `to` (minutes of the day; `to` may pass 1440, the next day).
// It is `to - from`, except in the night when the clocks change: 60 minutes more in October, 60 less in March. The price is
// charged for this real time, the same as on the server.
export function termMinutes(date,from,to){
    const at=(minutes)=>{
        const day=new Date(Date.parse(date+"T00:00:00Z")+Math.floor(minutes/1440)*86400000).toISOString().slice(0,10)
        return Date.parse(localIso(day,minutes%1440))
    }
    return (at(to)-at(from))/60000
}

// A Košice calendar day and clock time as an ISO string with the right offset for that day:
// ("2026-12-14", 480) -> "2026-12-14T08:00:00+01:00", ("2026-07-14", 480) -> "2026-07-14T08:00:00+02:00".
// `minutes` is 0..1439; the caller moves to the next day for times past midnight.
export function localIso(date,minutes){
    const wall=date+"T"+String(Math.floor(minutes/60)).padStart(2,"0")+":"+String(minutes%60).padStart(2,"0")+":00"
    for(const offset of ["+01:00","+02:00"]){
        if(offsetAt(Date.parse(wall+offset))===offset) return wall+offset
    }
    return wall+offsetAt(Date.parse(wall+"Z")) // the skipped hour of the spring change: take the offset after it
}

// The next (step 1) or the previous (step -1) full hour: 09:11 -> 10:00 or 09:00. The result is in UTC, which every helper here
// reads as Košice time. Counting real hours also passes the night when the clocks change.
export function shiftHour(iso,step){
    const hours=Date.parse(iso)/3600000
    return new Date((step>0?Math.floor(hours)+1:Math.ceil(hours)-1)*3600000).toISOString()
}

// Day of the week in Košice, 0 = Sunday.
export function weekday(iso){
    const t=read(iso)
    return new Date(Date.UTC(t.year,t.month-1,t.day)).getUTCDay()
}

// "2026-12-14" and the six days after it, with the index into the Monday-first name lists.
export function sevenDays(today){
    const start=Date.parse(today+"T12:00:00Z")
    return Array.from({length:7},(_,i)=>{
        const iso=new Date(start+i*86400000).toISOString()
        const date=iso.slice(0,10)
        return{date,name:(weekday(iso)+6)%7,number:+date.slice(8),month:+date.slice(5,7)}
    })
}

// "dnes", "zajtra", otherwise "pon 30. 11."
export function formatDay(iso,now){
    const diff=dayDiff(iso,now)
    if(diff===0) return strings.dates.today
    if(diff===1) return strings.dates.tomorrow
    return strings.dates.weekdays[weekday(iso)]+" "+formatShortDate(iso)
}

// 109 -> "1 h 49 min", 49 -> "49 min", 120 -> "2 h"
export const formatDuration=(minutes)=>[minutes>=60&&Math.floor(minutes/60)+" h",(minutes%60||!minutes)&&minutes%60+" min"].filter(Boolean).join(" ")

// Time left until `endIso`, in whole minutes, never below zero.
export function formatRemaining(endIso,now){
    return formatDuration(Math.max(0,Math.floor((new Date(endIso)-new Date(now))/60000)))
}

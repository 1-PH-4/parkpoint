// Pure filter logic, no imports. Temporary: when the API is agreed, send `filters` as request parameters and delete this file.
// filters: {date:"2026-11-26", from:"09:30", to:"12:30", priceMax:"2,00", type:"outdoor"}; null = nothing applied yet.
const DAYS=["sun","mon","tue","wed","thu","fri","sat"]
const DAY=1440

// "09:30" -> 570 (minutes since midnight)
const toMinutes=(time)=>{
    const [hours,minutes]=time.split(":")
    return +hours*60+ +minutes
}

function availabilityForSpot(spot){
    if(!spot.weekly_windows) return spot.availability
    return {
        windows:Object.entries(spot.weekly_windows)
            .filter(([,window])=>window)
            .map(([day,window])=>({day,...window})),
    }
}

// A spot is free for the request when the whole interval fits inside ONE availability window.
// Minutes are counted from midnight of the requested date, so a window that started the day before begins at -1440.
function fitsWindow(availability,date,from,to){
    const today=new Date(date+"T00:00:00Z").getUTCDay()
    for(const offset of [0,-DAY]){
        const weekday=DAYS[(today+(offset<0?6:0))%7]
        const windows=Array.isArray(availability.windows)
            ? availability.windows.filter((window)=>window.day===weekday)
            : availability.days.includes(weekday)?[availability]:[]

        for(const window of windows){
            const start=toMinutes(window.from)
            let end=toMinutes(window.to)
            if(end<start) end+=DAY // runs past midnight

            if(from>=offset+start&&to<=offset+end) return true
        }
    }
    return false
}

export function filterSpots(spots,filters){
    if(!filters) return spots

    // "2,50" -> 2.5; empty or invalid means no limit.
    const max=parseFloat(filters.priceMax.replace(",","."))
    const from=toMinutes(filters.from)
    let to=toMinutes(filters.to)
    if(to<=from) to+=DAY // Do earlier than Od means the next day (overnight parking)

    return spots.filter((spot)=>{
        if(spot.spot_type!==filters.type) return false
        if(Number.isFinite(max)&&spot.price>max) return false
        return fitsWindow(availabilityForSpot(spot),filters.date,from,to)
    })
}

// The end of the spot's availability window on the given day ("2026-12-14" -> "18:00"), or null when the spot has no window that day.
// Used for "voľné do" on the recommended cards. Only a window that starts on that day counts.
export function freeUntil(spot,date){
    const availability=availabilityForSpot(spot)
    const weekday=DAYS[new Date(date+"T00:00:00Z").getUTCDay()]
    const window=Array.isArray(availability.windows)
        ? availability.windows.find((item)=>item.day===weekday)
        : availability.days.includes(weekday)?availability:null
    return window?window.to:null
}

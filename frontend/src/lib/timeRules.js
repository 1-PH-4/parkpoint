// The time rules of booking and availability (minutes). Pure functions; an interval is [start, end].
export const TIME_STEP=10 // times are offered every 10 minutes
export const MIN_DURATION=30 // the shortest booking, owner window and usable free gap
export const BUFFER=10 // free minutes kept before and after a reservation

// The first step after `minutes`: 09:11 -> 09:20, 09:20 -> 09:30.
export const nextStep=(minutes)=>Math.floor(minutes/TIME_STEP)*TIME_STEP+TIME_STEP

// `intervals` without the range [from, to].
export function subtract(intervals,[from,to]){
    return intervals.flatMap(([a,b])=>{
        if(to<=a||from>=b) return[[a,b]]
        return[[a,Math.max(a,from)],[Math.min(b,to),b]].filter(([x,y])=>y>x)
    })
}

// Sorted, with touching and overlapping intervals joined.
export function mergeIntervals(intervals){
    return[...intervals].sort((x,y)=>x[0]-y[0]).reduce((merged,[a,b])=>{
        const last=merged.at(-1)
        if(last&&a<=last[1]) last[1]=Math.max(last[1],b)
        else merged.push([a,b])
        return merged
    },[])
}

// What can still be booked inside the owner's windows. Each reservation also takes BUFFER on both sides (never outside a
// window), blocks take only their own time, nothing before `earliest` counts, and a gap shorter than MIN_DURATION is taken.
// shortcut: one car per spot; with capacity > 1 the reservations to pass are the times when all places are full.
export function freeIntervals(windows,reservations,blocks=[],earliest=0){
    const taken=[...reservations.map(([a,b])=>[a-BUFFER,b+BUFFER]),...blocks,[0,earliest]]
    return taken.reduce(subtract,mergeIntervals(windows)).filter(([a,b])=>b-a>=MIN_DURATION)
}

import { mockStreets } from "./mock/streets";

// VITE_ variables are public in the browser: the key must be restricted to our domains in the Mapy.com account (frontend/CLAUDE.md).
const MAPY_API_KEY=import.meta.env.VITE_MAPY_API_KEY

// The mock lookup: the nearest street of a small table of Košice streets. The fallback of reverseGeocode below.
export function lookupAddress(position){
    let best=mockStreets[0]
    let bestDistance=Infinity
    for(const street of mockStreets){
        // Plain squared distance in degrees is enough to pick the nearest of ten streets in one city.
        const distance=(street.position[0]-position[0])**2+(street.position[1]-position[1])**2
        if(distance<bestDistance){
            best=street
            bestDistance=distance
        }
    }
    return {address:best.address,district:best.district}
}

// "Košice - Staré Mesto" -> "Staré Mesto": the district is shown without the city in front (the city is written next to it).
const withoutCity=(name)=>name.replace(/^Košice\s*[-–]\s*/,"")

// Address and district of a point on the map ([longitude, latitude]), from the Mapy.com reverse geocoding (GET /v1/rgeocode).
// The answer is a list of entities, the nearest first: its `name` is the address ("Kováčska 14") and its `regionalStructure` lists
// the parts it belongs to; the first municipality part is the district, the municipality itself is the fallback.
// Without a key, offline or on any other failure it gives the mock lookup instead, so the wizard always has an address.
// Only an abort (a newer position replaced this one) is thrown, so the caller can ignore it.
export async function reverseGeocode(position,signal){
    if(!MAPY_API_KEY) return lookupAddress(position)
    try{
        const params=new URLSearchParams({apikey:MAPY_API_KEY,lon:position[0],lat:position[1],lang:"sk"})
        const response=await fetch("https://api.mapy.com/v1/rgeocode?"+params,{signal})
        if(!response.ok) throw new Error("Reverse geocoding failed")
        const item=(await response.json()).items?.[0]
        const structure=item?.regionalStructure??[]
        const part=structure.find((entry)=>entry.type==="regional.municipality_part")??structure.find((entry)=>entry.type==="regional.municipality")
        if(!item?.name||!part?.name) throw new Error("Invalid reverse geocoding response")
        return {address:item.name,district:withoutCity(part.name)}
    }catch(error){
        if(error.name==="AbortError") throw error
        return lookupAddress(position)
    }
}

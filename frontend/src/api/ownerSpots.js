import { mockOwnerSpots, mockOwnerSpotsMode } from "./mock/ownerSpots";
import { simulateSave } from "./ownerSave";

// Store 1 of 3: the owner's spots (list, status, price, photos, entry code, description).
// shortcut: in memory and mock only, lost on reload; becomes GET/PUT /api/... with the backend.
// Same pattern as savedSpots.js: a module variable, a set of listeners, and a NEW array on every change
// (React notices a changed object, never a changed inside), so useSyncExternalStore re-renders every screen that reads it.
let spots=mockOwnerSpots
let loaded=false
const listeners=new Set()
const emit=()=>listeners.forEach((listener)=>listener())

export const getOwnerSpots=()=>spots
export const getOwnerSpot=(id)=>spots.find((spot)=>String(spot.id)===String(id))
export const isOwnerSpotsLoaded=()=>loaded

export function subscribeOwnerSpots(listener){
    listeners.add(listener)
    return()=>listeners.delete(listener)
}

// The first load of the list; later screens skip it because `loaded` stays true. mockOwnerSpotsMode picks the scenario.
export function loadOwnerSpots(signal){
    return new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>{
            if(mockOwnerSpotsMode==="error") return reject(new Error("Load failed"))
            if(mockOwnerSpotsMode==="empty") spots=[]
            loaded=true
            emit()
            resolve()
        },400)
        signal?.addEventListener("abort",()=>{
            clearTimeout(timer)
            reject(new DOMException("Aborted","AbortError"))
        })
    })
}

// Save changed fields of one spot. The server checks again what the screens check: 1 to 3 photos (the first is the cover), a price above zero.
export async function updateOwnerSpot(id,patch){
    if(patch.photos&&(patch.photos.length<1||patch.photos.length>3)) throw Object.assign(new Error("Invalid photos"),{code:"invalid"})
    if("price" in patch&&!(patch.price>0)) throw Object.assign(new Error("Invalid price"),{code:"invalid"})
    await simulateSave()
    spots=spots.map((spot)=>String(spot.id)===String(id)?{...spot,...patch}:spot)
    emit()
}

export async function deleteOwnerSpot(id){
    await simulateSave()
    spots=spots.filter((spot)=>String(spot.id)!==String(id))
    emit()
}

// Mock of "based on similar spots nearby". The real number comes from the server.
const recommendedByDistrict={"Staré Mesto":2.8,Ťahanovce:0.8}
export const getRecommendedPrice=(spot)=>recommendedByDistrict[spot.district]??1

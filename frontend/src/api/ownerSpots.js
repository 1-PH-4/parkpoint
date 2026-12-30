import { toMinutes } from "./availability";
import {isLongEnough} from "../lib/timeWindow";
import {TIME_STEP} from "../lib/timeRules";
import { mockOwnerSpots, mockOwnerSpotsMode } from "./mock/ownerSpots";
import { mockSpots } from "./mock/spots";
import { setSpotAvailability, WEEK_KEYS } from "./ownerAvailability";
import { simulateSave } from "./ownerSave";

// Store 1 of 3: the owner's spots (list, status, price, photos, entry code, description).
// Mock-only persistence; the backend contract returns these details and updates editable fields with PATCH /api/spots/{id}.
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

// The body of POST /api/spots (backend schemas/spot_creation.py SpotCreate), built from the wizard draft. One place, so connecting
// the backend later is "send this".
// photos: shortcut: the wizard keeps local preview URLs (the same as the edit screen 15a); the real backend expects strings
// (probably data URLs, at most 1,5 M characters each), so they have to be downscaled and converted when connecting.
export function toSpotCreateBody(draft){
    const body={
        name:draft.name.trim(),
        address:draft.address,
        district:draft.district,
        latitude:draft.latitude,
        longitude:draft.longitude,
        photos:draft.photos,
        spot_type:draft.spot_type,
        entry_method:draft.entry_method,
        max_vehicle_height_cm:draft.max_vehicle_height_cm,
        capacity:draft.capacity,
        description:draft.description.trim(),
        price:draft.price,
        weekly_windows:Object.fromEntries(WEEK_KEYS.map((key)=>[key,draft.weekly_windows?.[key]?{from:draft.weekly_windows[key].from,to:draft.weekly_windows[key].to}:null])),
    }
    // The entry code only exists for the "code" entry method; otherwise the key is absent (the backend refuses extra and empty values).
    if(draft.entry_method==="code") body.entry_code=draft.entry_code.trim()
    return body
}

const inRange=(text,min,max)=>typeof text==="string"&&text.length>=min&&text.length<=max
const validTime=(time)=>/^([01]\d|2[0-3]):[0-5]\d$/.test(time??"")&&toMinutes(time)%TIME_STEP===0

// The checks of the backend schema, so the screen and the server stay in step (except: the description may be empty and a window may be a whole day here and uses 10-minute steps with at least 30 minutes, the backend allows none of these yet). Throws the same kind of error as updateOwnerSpot.
function checkBody(body){
    const windows=Object.values(body.weekly_windows).filter(Boolean)
    const valid=
        inRange(body.name,1,100)&&inRange(body.address,1,200)&&inRange(body.district,1,100)&&
        Number.isFinite(body.latitude)&&Number.isFinite(body.longitude)&&
        body.photos.length>=1&&body.photos.length<=3&&
        ["outdoor","covered"].includes(body.spot_type)&&
        ["free","barrier","code","key_or_chip","doorman","visitor_registration"].includes(body.entry_method)&&
        (body.max_vehicle_height_cm===null||(Number.isInteger(body.max_vehicle_height_cm)&&body.max_vehicle_height_cm>=100&&body.max_vehicle_height_cm<=300))&&
        Number.isInteger(body.capacity)&&body.capacity>=1&&body.capacity<=10&&
        inRange(body.description,0,200)&&
        (body.entry_method!=="code"||inRange(body.entry_code,1,100))&&
        body.price>0&&body.price<=100&&
        windows.every((w)=>validTime(w.from)&&validTime(w.to)&&isLongEnough(w))
    if(!valid) throw Object.assign(new Error("Invalid spot"),{code:"invalid"})
}

// "Zverejniť miesto": the add-a-spot endpoint. Builds the body, checks it, and adds the new spot to the owner store in the shape
// of mockOwnerSpots (plus its weekly schedule to the availability store). Returns the new spot.
// The id is above every id of the customer mock spots and of the owner store, so it never collides with either.
// This mock assumes registration is complete; missing weekly availability does not change listing status.
export async function createOwnerSpot(draft){
    const body=toSpotCreateBody(draft)
    checkBody(body)
    await simulateSave()
    const id=Math.max(0,...mockSpots.map((spot)=>spot.id),...spots.map((spot)=>spot.id))+1
    const spot={
        id,
        name:body.name,
        address:body.address,
        district:body.district,
        city:draft.city||null, // the geocoding fallback gives ""; a missing city is null
        price:body.price,
        status:"active",
        spot_type:body.spot_type,
        entry_method:body.entry_method,
        max_vehicle_height_cm:body.max_vehicle_height_cm,
        capacity:body.capacity,
        entry_code:body.entry_code??"",
        description:body.description,
        photos:body.photos,
    }
    setSpotAvailability(id,body.weekly_windows)
    spots=[...spots,spot]
    emit()
    return spot
}

export async function deleteOwnerSpot(id){
    await simulateSave()
    spots=spots.filter((spot)=>String(spot.id)!==String(id))
    emit()
}

// Mock of "based on similar spots nearby". The real number comes from the server.
const recommendedByDistrict={"Staré Mesto":2.8,Ťahanovce:0.8}
export const getRecommendedPrice=(spot)=>recommendedByDistrict[spot.district]??1

import { getOwnerSpots } from "./ownerSpots";

// The draft of the add-a-spot wizard (section 6): one object, written step by step, written into the owner spots store only at
// "Zverejniť miesto" (createOwnerSpot). Same pattern as ownerSpots.js: a module variable, listeners and a NEW object on every change.
// shortcut: in memory only, lost on reload; the backend has no draft, so this stays on the device.
// The draft holds the exact position until publishing; public spot data includes it afterward, while the street address stays private until payment.
// `weekly_windows` is null until the owner opens Dostupnosť; then { mon..sun: {from,to} or null }.
export const emptyDraft = {
    latitude: null,
    longitude: null,
    address: "",
    district: "",
    city: "", // from the geocoding ("" when it has no city); not in the POST body (no backend field yet), only in the local store entry, where "" becomes null
    name: "",
    spot_type: null,
    max_vehicle_height_cm: 200,
    capacity: 1,
    entry_method: null,
    entry_code: "",
    description: "",
    photos: [],
    price: null,
    weekly_windows: null,
};

let draft = emptyDraft;
const listeners = new Set();
const emit = () => listeners.forEach((listener) => listener());

export const getSpotDraft = () => draft;

export function subscribeSpotDraft(listener){
    listeners.add(listener)
    return()=>listeners.delete(listener)
}

export function updateSpotDraft(patch){
    draft={...draft,...patch}
    emit()
}

// The flow is over (published, or left by the X or the back arrow): forget everything. Preview URLs of photos that did not
// reach the owner store are released here, so a dropped draft does not hold memory.
export function clearSpotDraft(){
    const kept=getOwnerSpots().flatMap((spot)=>spot.photos)
    draft.photos.filter((url)=>url.startsWith("blob:")&&!kept.includes(url)).forEach((url)=>URL.revokeObjectURL(url))
    draft=emptyDraft
    emit()
}

// At least one day of the weekly schedule has a time window. "Zverejniť miesto" needs it.
export const hasAvailability=(value)=>Object.values(value.weekly_windows??{}).some(Boolean)

// The first step whose data is still missing, so a step opened by a typed address (or after a reload) sends the owner back.
export function firstMissingStep(value){
    if(value.latitude===null) return "location"
    if(!value.name.trim()||!value.spot_type) return "details"
    if(!value.entry_method||(value.entry_method==="code"&&!value.entry_code.trim())) return "entry"
    if(!value.photos.length) return "photos"
    return null
}

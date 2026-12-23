import { mockUser } from "./mock/users";
import { simulateSave } from "./ownerSave";

// The profile of the signed-in user, shared by both modes (customer and owner).
// Field names are provisional: there is no backend endpoint for the profile yet, the team has to agree on them.
// shortcut: in memory and mock only, lost on reload; becomes GET/PUT /api/me with the backend.
// Same pattern as ownerSpots.js: a module variable, a set of listeners, and a NEW object on every change,
// so useSyncExternalStore re-renders every screen that reads it.
let profile={
    first_name:mockUser.first_name,
    last_name:mockUser.last_name,
    email:mockUser.email,
    phone:mockUser.phone,
    registered_at:mockUser.registered_at,
    // The picture: a path of the mock image at first, an object URL (blob:...) after the user picks one, or null for the grey placeholder.
    photo_url:mockUser.photo,
}
const listeners=new Set()
const emit=()=>listeners.forEach((listener)=>listener())

export const getProfile=()=>profile

export function subscribeProfile(listener){
    listeners.add(listener)
    return()=>listeners.delete(listener)
}

// One e-mail check for Upraviť profil and Prihlásenie.
export const isEmail=(text)=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text.trim())

// The rules of the form. Returns {field:code} for every wrong field; an empty object means valid.
// The screens turn the code into a Slovak text, and updateProfile checks again (the server never trusts the form).
export function validateProfile(fields){
    const errors={}
    if(!fields.first_name.trim()) errors.first_name="required"
    if(!fields.last_name.trim()) errors.last_name="required"
    if(!isEmail(fields.email)) errors.email="format"
    if(!/^\+421 \d{3} \d{3} \d{3}$/.test(fields.phone.trim())) errors.phone="format"
    return errors
}

// Save the four text fields. A failed save (mockOwnerSaveMode) throws and changes nothing.
export async function updateProfile(fields){
    if(Object.keys(validateProfile(fields)).length) throw Object.assign(new Error("Invalid profile"),{code:"invalid"})
    await simulateSave()
    profile={
        ...profile,
        first_name:fields.first_name.trim(),
        last_name:fields.last_name.trim(),
        email:fields.email.trim(),
        phone:fields.phone.trim(),
    }
    emit()
}

// The photo has its own save button, so it is written at once and apart from the text fields.
// The replaced object URL is released, otherwise the browser keeps the picture in memory until the page closes.
export function setProfilePhoto(url){
    if(profile.photo_url&&profile.photo_url!==url) URL.revokeObjectURL(profile.photo_url)
    profile={...profile,photo_url:url}
    emit()
}

export const removeProfilePhoto=()=>setProfilePhoto(null)

import { pickCardGradient } from "../lib/cardGradient";
import { MOCK_NOW } from "./mock/now";
import { mockVehicles, mockVehiclesMode } from "./mock/vehicles";
import { simulateSave } from "./ownerSave";

// The customer's saved vehicles: one store for Moje vozidlá and for the booking flow (it reads the default vehicle from here).
// shortcut: in memory and mock only, lost on reload; becomes GET/POST/PUT/DELETE /api/vehicles with the backend.
// Same pattern as ownerSpots.js: a module variable, a set of listeners, and a NEW array on every change.
// The rules are kept here, not in the screens: exactly one default vehicle, the first vehicle added is the default,
// deleting the default makes the first remaining one the default.
let vehicles=mockVehiclesMode==="empty"?[]:mockVehicles
const listeners=new Set()
const emit=()=>listeners.forEach((listener)=>listener())

export const getVehicleList=()=>vehicles
export const getVehicle=(id)=>vehicles.find((vehicle)=>String(vehicle.id)===String(id))

export function subscribeVehicles(listener){
    listeners.add(listener)
    return()=>listeners.delete(listener)
}

// The first load of the list (the screens show their loading and error states from it) and what the booking flow reads:
// every vehicle has a `name` (brand and model), the default one comes first.
export async function getVehicles(signal) {
    await Promise.resolve();
    signal.throwIfAborted();

    if (mockVehiclesMode === "error") throw new Error("Mock vehicles request failed");
    const withName=vehicles.map((vehicle)=>({...vehicle,name:vehicle.brand+" "+vehicle.model}))
    return withName.sort((a,b)=>Number(b.is_default)-Number(a.is_default))
}

export const MIN_YEAR=1950
export const MAX_YEAR=new Date(MOCK_NOW).getFullYear()

// "ke123ab" and "KE 123 AB" are the same plate; the stored form is "KE 123 AB". Returns null when it is not a whole plate.
export function normalizePlate(text){
    const compact=text.replace(/\s/g,"").toUpperCase()
    return /^[A-Z]{2}\d{3}[A-Z]{2}$/.test(compact)?compact.slice(0,2)+" "+compact.slice(2,5)+" "+compact.slice(5):null
}

// The rules of the form. Returns {field:code} for every wrong field; an empty object means valid. updateVehicle checks again.
export function validateVehicle(fields){
    const errors={}
    if(!fields.brand.trim()) errors.brand="required"
    if(!fields.model.trim()) errors.model="required"
    if(!normalizePlate(fields.plate)) errors.plate="format"
    const year=Number(fields.year)
    if(!/^\d{4}$/.test(fields.year.trim())||year<MIN_YEAR||year>MAX_YEAR) errors.year="range"
    return errors
}

// An object URL is released when its picture leaves the store, otherwise the browser keeps it in memory.
const release=(url)=>{if(url?.startsWith("blob:")) URL.revokeObjectURL(url)}

// Add a vehicle (id null) or change one. A failed save (mockOwnerSaveMode) throws and changes nothing.
export async function saveVehicle(id,fields){
    if(Object.keys(validateVehicle(fields)).length) throw Object.assign(new Error("Invalid vehicle"),{code:"invalid"})
    await simulateSave()
    const values={
        brand:fields.brand.trim(),
        model:fields.model.trim(),
        plate:normalizePlate(fields.plate),
        color:fields.color.trim(),
        year:Number(fields.year),
        photo:fields.photo,
    }
    if(id===null){
        const added={
            id:Math.max(0,...vehicles.map((vehicle)=>vehicle.id))+1,
            ...values,
            // Chosen once, when the add screen opens (so the screen can show it), and stored with the vehicle.
            card_gradient:fields.card_gradient??pickCardGradient(vehicles.map((vehicle)=>vehicle.card_gradient)),
            is_default:vehicles.length===0,
        }
        vehicles=[...vehicles,added]
    }else{
        const old=getVehicle(id)
        if(old.photo!==values.photo) release(old.photo)
        vehicles=vehicles.map((vehicle)=>String(vehicle.id)===String(id)?{...vehicle,...values}:vehicle)
    }
    emit()
}

export function setDefaultVehicle(id){
    vehicles=vehicles.map((vehicle)=>({...vehicle,is_default:String(vehicle.id)===String(id)}))
    emit()
}

export function deleteVehicle(id){
    const removed=getVehicle(id)
    if(!removed) return
    release(removed.photo)
    vehicles=vehicles.filter((vehicle)=>vehicle!==removed)
    if(removed.is_default&&vehicles.length) vehicles=vehicles.map((vehicle,index)=>({...vehicle,is_default:index===0}))
    emit()
}

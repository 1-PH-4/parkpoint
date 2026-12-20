import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";

import { getVehicle, getVehicleList, saveVehicle, validateVehicle } from "../api/vehicles";
import EditShell from "../features/owner/EditShell";
import VehicleForm from "../features/vehicles/VehicleForm";
import useBack from "../hooks/useBack";
import { pickCardGradient } from "../lib/cardGradient";
import { strings } from "../lib/strings";

const t=strings.vehicles

// The draft lives here: the fields on screen are a copy, the store changes only when "Uložiť vozidlo" succeeds.
// `vehicle` is the vehicle being edited, or null when a new one is added (the same screen with empty fields).
function VehicleDraft({vehicle}){
    const goBack=useBack("/profile/vehicles")
    const [draft,setDraft]=useState(()=>({
        brand:vehicle?.brand??"",
        model:vehicle?.model??"",
        plate:vehicle?.plate??"",
        color:vehicle?.color??"",
        year:vehicle?String(vehicle.year):"",
        photo:vehicle?.photo??null,
        // A new vehicle gets its card colour now and the store keeps it: the list card shows it while the vehicle has no photo.
        card_gradient:vehicle?.card_gradient??pickCardGradient(getVehicleList().map((v)=>v.card_gradient)),
    }))
    // The picked photo is an object URL; one that was never saved is released again (replaced, or the screen is left).
    const pending=useRef(null)
    const errors=validateVehicle(draft)

    useEffect(()=>()=>{
        if(pending.current) URL.revokeObjectURL(pending.current)
    },[])

    const pickPhoto=(file)=>{
        if(pending.current) URL.revokeObjectURL(pending.current)
        pending.current=URL.createObjectURL(file)
        setDraft((current)=>({...current,photo:pending.current}))
    }

    const save=async()=>{
        await saveVehicle(vehicle?.id??null,draft)
        pending.current=null // handed over to the store
    }

    return(
        <EditShell
            title={vehicle?t.editTitle:t.add}
            onBack={goBack}
            saveLabel={t.save}
            saveError={t.saveError}
            saveDisabled={Object.keys(errors).length>0}
            draftKey={JSON.stringify({...draft,photo:Boolean(draft.photo)})}
            onSave={save}
        >
            <VehicleForm draft={draft} errors={errors} onChange={setDraft} onPhoto={pickPhoto}/>
        </EditShell>
    )
}

// Upraviť vozidlo (8c) at /profile/vehicles/:id/edit, and the same screen with empty fields at /profile/vehicles/new.
export default function VehicleEditPage(){
    const {id}=useParams()
    const goBack=useBack("/profile/vehicles")
    if(!id) return <VehicleDraft vehicle={null}/>
    const vehicle=getVehicle(id)
    if(!vehicle) return <EditShell title={t.editTitle} onBack={goBack} notFound={t.notFound} missing/>
    return <VehicleDraft vehicle={vehicle}/>
}

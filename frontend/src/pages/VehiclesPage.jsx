import { VehicleCarProfileRegular } from "@fluentui/react-icons";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { deleteVehicle, setDefaultVehicle } from "../api/vehicles";
import CardListScreen from "../components/CardListScreen";
import ConfirmSheet from "../components/ConfirmSheet";
import { useOnline } from "../features/map/useMapData";
import VehicleCard from "../features/vehicles/VehicleCard";
import useBack from "../hooks/useBack";
import useVehicleList from "../hooks/useVehicleList";
import { strings } from "../lib/strings";

const t=strings.vehicles

// Moje vozidlá, 8a and 8b: large photo cards, the row menu (Upraviť, Nastaviť ako predvolené, Odstrániť) and the pinned "Pridať vozidlo".
// Customer mode only (the row is in the customer's Profil). The list comes from the vehicle store, so an edit on another screen shows here at once.
export default function VehiclesPage(){
    const online=useOnline()
    const navigate=useNavigate()
    const goBack=useBack("/profile")
    const {vehicles,status,retry}=useVehicleList()
    const [menuId,setMenuId]=useState(null)
    const [deleting,setDeleting]=useState(null)

    return(
        <CardListScreen
            title={t.title}
            onBack={goBack}
            addLabel={t.add}
            onAdd={()=>navigate("/profile/vehicles/new")}
            status={status}
            online={online}
            errorText={t.error}
            offlineText={t.offline}
            onRetry={retry}
            isEmpty={!vehicles.length}
            empty={{icon:VehicleCarProfileRegular,title:t.empty,hint:t.emptyHint}}
            sheet={deleting&&(
                <ConfirmSheet
                    title={t.confirmTitle}
                    cancelLabel={t.confirmCancel}
                    confirmLabel={t.confirmYes}
                    onAnswer={(yes)=>{
                        if(yes) deleteVehicle(deleting.id)
                        setDeleting(null)
                    }}
                >
                    <p>{t.confirmText.replace("{name}",deleting.brand+" "+deleting.model)}</p>
                </ConfirmSheet>
            )}
        >
            {vehicles.map((vehicle)=>(
                <VehicleCard
                    key={vehicle.id}
                    vehicle={vehicle}
                    menuOpen={menuId===vehicle.id}
                    onMenu={()=>setMenuId(menuId===vehicle.id?null:vehicle.id)}
                    onCloseMenu={()=>setMenuId(null)}
                    onMakeDefault={()=>{setMenuId(null);setDefaultVehicle(vehicle.id)}}
                    onDelete={()=>{setMenuId(null);setDeleting(vehicle)}}
                />
            ))}
        </CardListScreen>
    )
}

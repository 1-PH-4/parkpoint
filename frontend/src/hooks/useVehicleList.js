import { useEffect, useState, useSyncExternalStore } from "react";

import { getVehicleList, getVehicles, subscribeVehicles } from "../api/vehicles";

// The vehicles of Moje vozidlá: the list comes from the store (so a change shows at once), `status`
// ("loading" | "ready" | "error") is about the first load only. `retry` loads again after an error.
export default function useVehicleList(){
    const vehicles=useSyncExternalStore(subscribeVehicles,getVehicleList)
    const [status,setStatus]=useState("loading")
    const [attempt,setAttempt]=useState(0)

    useEffect(()=>{
        const controller=new AbortController()
        getVehicles(controller.signal)
            .then(()=>setStatus("ready"))
            .catch((error)=>{if(error.name!=="AbortError") setStatus("error")})
        return()=>controller.abort()
    },[attempt])

    const retry=()=>{
        setStatus("loading")
        setAttempt((n)=>n+1)
    }
    return{vehicles,status,retry}
}

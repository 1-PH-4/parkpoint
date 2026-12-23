import { useCallback, useEffect, useState } from "react";

import { getVehicles } from "../../api/vehicles";

// The saved vehicles and the chosen one (the default vehicle first). status: "loading" | "ready" | "empty" | "error".
// `preferredPlate` (optional): the vehicle to preselect, for "Rezervovať znova".
export default function useVehicles(online,preferredPlate){
    const [vehicles,setVehicles]=useState([])
    const [status,setStatus]=useState("loading")
    const [attempt,setAttempt]=useState(0)
    const [chosenId,setChosenId]=useState(null)

    const retry=useCallback(()=>{
        setStatus("loading")
        setAttempt((value)=>value+1)
    },[])

    useEffect(()=>{
        if(!online) return
        const controller=new AbortController()
        getVehicles(controller.signal)
            .then((list)=>{
                setVehicles(list)
                setStatus(list.length?"ready":"empty")
            })
            .catch((error)=>{
                if(error.name!=="AbortError") setStatus("error")
            })
        return()=>controller.abort()
    },[online,attempt])

    const selected=vehicles.find((v)=>v.id===chosenId)??vehicles.find((v)=>v.plate===preferredPlate)??vehicles.find((v)=>v.is_default)??vehicles[0]??null
    return{vehicles,status,retry,selected,choose:setChosenId}
}

import { useEffect, useState, useSyncExternalStore } from "react";

import { getOwnerSpots, isOwnerSpotsLoaded, loadOwnerSpots, subscribeOwnerSpots } from "../api/ownerSpots";

// The owner's spots: the list comes from the store (so every screen shows the same data at once),
// `status` ("loading" | "ready" | "error") is only about the first load. `retry` loads again after an error.
export default function useOwnerSpots(){
    const spots=useSyncExternalStore(subscribeOwnerSpots,getOwnerSpots)
    const [status,setStatus]=useState(isOwnerSpotsLoaded()?"ready":"loading")
    const [attempt,setAttempt]=useState(0)

    useEffect(()=>{
        if(isOwnerSpotsLoaded()) return
        const controller=new AbortController()
        loadOwnerSpots(controller.signal)
            .then(()=>setStatus("ready"))
            .catch((e)=>{if(e.name!=="AbortError") setStatus("error")})
        return()=>controller.abort()
    },[attempt])

    const retry=()=>{
        setStatus("loading")
        setAttempt((n)=>n+1)
    }
    return{spots,status,retry}
}

import { useCallback, useEffect, useState } from "react";

import { getOwnerOverview } from "../../api/ownerReservations";

// The income, the spots and the reservations of the owner. status: "loading" | "ready" | "error".
export default function useOwnerOverview(online){
    const [data,setData]=useState({income:null,spots:[],reservations:[]})
    const [status,setStatus]=useState("loading")
    const [attempt,setAttempt]=useState(0)

    const retry=useCallback(()=>{
        setStatus("loading")
        setAttempt((value)=>value+1)
    },[])

    useEffect(()=>{
        if(!online) return
        const controller=new AbortController()
        getOwnerOverview(controller.signal)
            .then((result)=>{
                setData(result)
                setStatus("ready")
            })
            .catch((error)=>{
                if(error.name!=="AbortError") setStatus("error")
            })
        return()=>controller.abort()
    },[online,attempt])

    return{...data,status,retry}
}

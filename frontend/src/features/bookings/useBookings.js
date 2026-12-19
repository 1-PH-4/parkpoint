import { useCallback, useEffect, useState } from "react";

import { getBookings } from "../../api/bookings";

// The reservations of the customer. status: "loading" | "ready" | "empty" | "error".
export default function useBookings(online){
    const [bookings,setBookings]=useState([])
    const [status,setStatus]=useState("loading")
    const [attempt,setAttempt]=useState(0)

    const retry=useCallback(()=>{
        setStatus("loading")
        setAttempt((value)=>value+1)
    },[])

    useEffect(()=>{
        if(!online) return
        const controller=new AbortController()
        getBookings(controller.signal)
            .then((list)=>{
                setBookings(list)
                setStatus(list.length?"ready":"empty")
            })
            .catch((error)=>{
                if(error.name!=="AbortError") setStatus("error")
            })
        return()=>controller.abort()
    },[online,attempt])

    return{bookings,status,retry}
}

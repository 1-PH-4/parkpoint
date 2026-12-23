import { useCallback, useEffect, useState } from "react";

import { getOwnerOverview } from "../../api/ownerReservations";
import { dayDiff } from "../../lib/formatDate";
import { NOW } from "../bookings/bookingTimes";

// "Now" is APP_NOW (api/clock.js) everywhere, like the Rezervácie screens (bookingTimes.js).
const ms=(iso)=>Date.parse(iso)
export const isInProgress=(r)=>ms(r.starts_at)<=ms(NOW)&&ms(NOW)<ms(r.ends_at)
export const isUpcomingToday=(r)=>ms(r.starts_at)>ms(NOW)&&dayDiff(r.starts_at,NOW)===0
// The detail has a screen only for these two; a finished reservation has none in the mockup.
export const detailVariant=(r)=>isInProgress(r)?"live":ms(r.starts_at)>ms(NOW)?"upcoming":null

// The income and the reservations of the owner. status: "loading" | "ready" | "error".
export default function useOwnerOverview(online){
    const [data,setData]=useState({income:null,reservations:[]})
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

import { useEffect } from "react";

// While a booking screen is open, the offered times and a passed start follow the clock (`tick` comes from useBooking).
export default function useClockTick(tick){
    useEffect(()=>{
        tick()
        const timer=setInterval(tick,15000)
        return()=>clearInterval(timer)
    },[tick])
}

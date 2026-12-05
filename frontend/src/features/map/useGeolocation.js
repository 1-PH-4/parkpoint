import { useState } from "react";

// Asks for the position only when locate() is called, so the permission prompt appears on click.
// status: idle | locating | ready | denied | unavailable
export default function useGeolocation(){
    const [status,setStatus]=useState("idle")
    const [position,setPosition]=useState(null)

    const locate=(onSuccess)=>{
        if(!window.isSecureContext||!navigator.geolocation){
            setStatus("unavailable")
            return
        }
        setStatus("locating")
        navigator.geolocation.getCurrentPosition(
            ({coords})=>{
                const next=[coords.longitude,coords.latitude]
                setPosition(next)
                setStatus("ready")
                onSuccess?.(next)
            },
            (error)=>setStatus(error.code===error.PERMISSION_DENIED?"denied":"unavailable"),
            {enableHighAccuracy:true,timeout:10000},
        )
    }

    return{status,position,locate}
}

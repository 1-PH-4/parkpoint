import { useEffect, useState, useSyncExternalStore } from "react";

import { getPaymentMethodList, getPaymentMethods, subscribePaymentMethods } from "../api/paymentMethods";

// The saved payment methods: the list comes from the store (so a change shows at once), `status`
// ("loading" | "ready" | "error") is about the first load only. `retry` loads again after an error.
export default function usePaymentMethods(){
    const methods=useSyncExternalStore(subscribePaymentMethods,getPaymentMethodList)
    const [status,setStatus]=useState("loading")
    const [attempt,setAttempt]=useState(0)

    useEffect(()=>{
        const controller=new AbortController()
        getPaymentMethods(controller.signal)
            .then(()=>setStatus("ready"))
            .catch((error)=>{if(error.name!=="AbortError") setStatus("error")})
        return()=>controller.abort()
    },[attempt])

    const retry=()=>{
        setStatus("loading")
        setAttempt((n)=>n+1)
    }
    return{methods,status,retry}
}

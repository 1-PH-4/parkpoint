import { useEffect, useState } from "react";

import { getSpot } from "../../api/spots";

// Loads one public spot by id. status: "loading", "error", "missing" (it no longer exists) or "ready".
export default function useSpot(id){
    const [result,setResult]=useState({status:"loading",spot:null,id:null,attempt:0})
    const [attempt,setAttempt]=useState(0)

    useEffect(()=>{
        let current=true // an answer for a page the user already left is ignored
        getSpot(id).then(
            (spot)=>current&&setResult({status:spot?"ready":"missing",spot,id,attempt}),
            ()=>current&&setResult({status:"error",spot:null,id,attempt}),
        )
        return()=>{current=false}
    },[id,attempt])

    // An answer for another id or an earlier try is not shown: that is "loading" again.
    const fresh=result.id===id&&result.attempt===attempt
    return{status:fresh?result.status:"loading",spot:fresh?result.spot:null,retry:()=>setAttempt((value)=>value+1)}
}

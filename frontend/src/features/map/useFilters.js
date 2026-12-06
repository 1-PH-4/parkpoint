import { useState } from "react";

// Visual only for now. To wire the API later, send `applied` with the spots request.
const initial={
    from:"08:00",
    to:"11:00",
    priceFrom:"0,50",
    priceTo:"2,00",
    type:"outdoor",
    height:"1,9",
}

// `draft` is what the open sheet edits; it becomes `applied` only on apply().
export default function useFilters(){
    const [applied,setApplied]=useState(initial)
    const [draft,setDraft]=useState(initial)

    return{
        applied,
        draft,
        open:()=>setDraft(applied),
        update:(key,value)=>setDraft((current)=>({...current,[key]:value})),
        apply:()=>setApplied(draft),
    }
}

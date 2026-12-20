import { useEffect, useRef } from "react";
import { Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";

import { clearSpotDraft, firstMissingStep } from "../api/ownerSpotDraft";
import useSpotDraft from "../hooks/useSpotDraft";

const BASE="/owner/spots/new/"
const ORDER=["location","details","entry","photos","price"]

// Pridať miesto (section 6): the frame of the five steps. It owns three things the steps share:
// - the draft is dropped when the flow ends, however it ends (published, the X, the back arrow of the first step): that is this
//   layout unmounting, so one cleanup covers every way out;
// - a step opened before the steps in front of it are filled (a typed address, a reload) goes back to the first missing one;
// - `go(step)` moves between steps with `replace`, so the whole wizard is ONE entry in the browser history: the X and the back
//   button of the phone leave it in one tap, and a published spot is not "undone" by going back through five steps.
// The steps get `go` and `close` through the outlet context (useOutletContext).
export default function AddSpotPage(){
    const draft=useSpotDraft()
    const navigate=useNavigate()
    const {key,pathname}=useLocation()
    // Opened directly (typed address, reload): there is no page behind us, so leaving goes to the list instead of out of the app.
    const opened=useRef(key)

    useEffect(()=>()=>clearSpotDraft(),[])

    const step=pathname.split("/").pop()
    const missing=firstMissingStep(draft)
    const here=step==="availability"?"price":step
    if(missing&&ORDER.indexOf(missing)<ORDER.indexOf(here)) return <Navigate to={BASE+missing} replace/>

    const go=(next)=>navigate(BASE+next,{replace:true})
    const close=()=>{
        if(opened.current==="default") navigate("/owner/spots",{replace:true})
        else navigate(-1)
    }

    return <Outlet context={{go,close}}/>
}

import { useLocation, useNavigate } from "react-router-dom";

// Back button: one step back in history. When the page was opened directly (nothing to go back to),
// go to `fallback` instead, so the button never leaves the app.
export default function useBack(fallback){
    const navigate=useNavigate()
    const {key}=useLocation()
    return()=>{
        if(key==="default") navigate(fallback,{replace:true})
        else navigate(-1)
    }
}

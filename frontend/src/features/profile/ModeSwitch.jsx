import { useNavigate } from "react-router-dom";

import SlideSwitch from "../../components/SlideSwitch";
import useMode from "../../hooks/useMode";
import { strings } from "../../lib/strings";

// The customer / owner switch. After it commits, Profil stays open, now in the new mode.
// `modeSwitch` in the navigation state makes the new screen fade in (AppLayout).
export default function ModeSwitch(){
    const {owner}=useMode()
    const navigate=useNavigate()
    return(
        <SlideSwitch
            checked={owner}
            ariaLabel={strings.mode.switchLabel}
            offLabel={strings.mode.toOwner}
            onLabel={strings.mode.toCustomer}
            onCommit={()=>navigate(owner?"/profile":"/owner/profile",{state:{modeSwitch:true}})}
        />
    )
}

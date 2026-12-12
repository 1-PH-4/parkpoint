import { ChevronRightRegular } from "@fluentui/react-icons";
import { useNavigate } from "react-router-dom";

import { mockUser } from "../../api/mock/users";
import Avatar from "../../components/Avatar";
import useMode from "../../hooks/useMode";

// The card at the top of Profil. It opens Upraviť profil in the same mode.
// shortcut: reads mockUser directly; becomes a call in src/api/ with the backend.
export default function AccountCard(){
    const navigate=useNavigate()
    const {prefix}=useMode()
    return(
        <button
            type="button"
            onClick={()=>navigate(prefix+"/profile/edit")}
            className="flex items-center gap-3 rounded-lg border border-border bg-surface p-4 text-left shadow-card active:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
            <Avatar size={64}/>
            <span className="min-w-0 flex-1">
                <span className="block truncate text-heading">{mockUser.first_name+" "+mockUser.last_name}</span>
                <span className="block truncate text-body-sm text-ink-muted">{mockUser.email}</span>
            </span>
            <ChevronRightRegular fontSize={20} aria-hidden="true" className="shrink-0 text-ink-muted"/>
        </button>
    )
}

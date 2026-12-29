import { ChevronRightRegular } from "@fluentui/react-icons";
import { useNavigate } from "react-router-dom";

import Avatar from "../../components/Avatar";
import useMode from "../../hooks/useMode";
import useProfile from "../../hooks/useProfile";

// The card at the top of Profil. It opens Upraviť profil in the same mode.
export default function AccountCard(){
    const navigate=useNavigate()
    const {prefix}=useMode()
    const profile=useProfile()
    return(
        <button
            type="button"
            onClick={()=>navigate(prefix+"/profile/edit")}
            className="press flex items-center gap-3.5 rounded-lg border border-border bg-surface p-4 text-left shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
            <Avatar size={60} photo={profile.photo_url} firstName={profile.first_name} lastName={profile.last_name}/>
            <span className="min-w-0 flex-1">
                <span className="block truncate text-account-name">{profile.first_name+" "+profile.last_name}</span>
                <span className="block truncate text-body-sm text-ink-secondary">{profile.email}</span>
            </span>
            <ChevronRightRegular fontSize={20} aria-hidden="true" className="shrink-0"/>
        </button>
    )
}

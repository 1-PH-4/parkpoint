import { useNavigate } from "react-router-dom";

import Avatar from "../../components/Avatar";
import useMode from "../../hooks/useMode";
import useProfile from "../../hooks/useProfile";
import { strings } from "../../lib/strings";

// Who is signed in, at the top of Profil, with the button that opens Upraviť profil in the same mode.
export default function AccountCard(){
    const navigate=useNavigate()
    const {prefix}=useMode()
    const profile=useProfile()
    return(
        <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3.5 py-2">
                <Avatar size={64} photo={profile.photo_url} firstName={profile.first_name} lastName={profile.last_name}/>
                <div className="min-w-0 flex-1">
                    <p className="truncate text-title-section tracking-section">{profile.first_name+" "+profile.last_name}</p>
                    <p className="truncate text-body-sm text-ink-secondary">{profile.email}</p>
                </div>
            </div>
            <button
                type="button"
                onClick={()=>navigate(prefix+"/profile/edit")}
                className="press h-touch rounded-full bg-surface-button text-segment focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
                {strings.editProfile.title}
            </button>
        </div>
    )
}

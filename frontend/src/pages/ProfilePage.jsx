import { useState } from "react";
import { useNavigate } from "react-router-dom";

import NotificationButton from "../components/NotificationButton";
import ScreenHeader from "../components/ScreenHeader";
import useMode from "../hooks/useMode";
import useNotifications from "../hooks/useNotifications";
import AccountCard from "../features/profile/AccountCard";
import ModeSwitch from "../features/profile/ModeSwitch";
import ProfileMenu from "../features/profile/ProfileMenu";
import { strings } from "../lib/strings";

// Profil of both modes: the same screen under /profile and /owner/profile.
export default function ProfilePage(){
    const {owner,prefix}=useMode()
    const navigate=useNavigate()
    const unread=useNotifications().some((n)=>!n.is_read)
    // The "Majiteľ" chip pops in only after a switch on this screen.
    const [firstMode]=useState(owner)
    const [switched,setSwitched]=useState(false)
    if(!switched&&owner!==firstMode) setSwitched(true)
    return(
        <div className="flex h-full flex-col bg-surface-muted">
            <ScreenHeader
                title={strings.profile.title}
                owner={owner}
                chipClassName={switched?"motion-safe:animate-chip-pop":""}
                right={<NotificationButton unread={unread} onClick={()=>navigate(prefix+"/notifications")}/>}
            />
            {/* The scrolling box is not a flex column itself, otherwise its children would shrink instead of scroll. */}
            <div className="min-h-0 flex-1 overflow-y-auto">
                <div className="flex flex-col gap-6 p-4">
                    <AccountCard/>
                    <ModeSwitch/>
                    <ProfileMenu/>
                </div>
            </div>
        </div>
    )
}

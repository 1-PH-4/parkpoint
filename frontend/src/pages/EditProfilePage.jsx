import { useState } from "react";

import Button from "../components/Button";
import DetailHeader from "../components/DetailHeader";
import useBack from "../hooks/useBack";
import useMode from "../hooks/useMode";
import EditProfileForm from "../features/profile/EditProfileForm";
import PhotoSheet from "../features/profile/PhotoSheet";
import { strings } from "../lib/strings";

// Upraviť profil, shared by both modes (/profile/edit and /owner/profile/edit). Back returns to the Profil it came from.
export default function EditProfilePage(){
    const {owner,prefix}=useMode()
    const goBack=useBack(prefix+"/profile")
    const [photoOpen,setPhotoOpen]=useState(false)
    return(
        <div className="flex h-full flex-col bg-surface-muted motion-safe:animate-fade-up">
            <DetailHeader title={strings.editProfile.title} owner={owner} onBack={goBack}/>
            <div className="min-h-0 flex-1 overflow-y-auto">
                <EditProfileForm onChangePhoto={()=>setPhotoOpen(true)}/>
            </div>
            {/* Pinned at the bottom: the form scrolls, the button stays. */}
            <div className="flex flex-none flex-col border-t border-border bg-surface p-4">
                <Button>{strings.editProfile.save}</Button>
            </div>
            {photoOpen&&<PhotoSheet onClose={()=>setPhotoOpen(false)}/>}
        </div>
    )
}

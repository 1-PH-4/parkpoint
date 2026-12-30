import { useState } from "react";

import { updateProfile, validateProfile } from "../api/profile";
import useBack from "../hooks/useBack";
import useMode from "../hooks/useMode";
import useProfile from "../hooks/useProfile";
import EditShell from "../features/owner/EditShell";
import EditProfileForm from "../features/profile/EditProfileForm";
import PhotoSheet from "../features/profile/PhotoSheet";
import { strings } from "../lib/strings";

const t=strings.editProfile

// The draft lives here: the fields on screen are a copy, the store changes only when "Uložiť zmeny" succeeds.
function ProfileForm({profile}){
    const {owner,prefix}=useMode()
    const goBack=useBack(prefix+"/profile")
    const [draft,setDraft]=useState({first_name:profile.first_name,last_name:profile.last_name,email:profile.email,phone:profile.phone})
    const [photoOpen,setPhotoOpen]=useState(false)
    const errors=validateProfile(draft)

    return(
        <EditShell
            plain
            title={t.title}
            owner={owner}
            onBack={goBack}
            saveLabel={t.save}
            saveError={t.saveError}
            saveDisabled={Object.keys(errors).length>0}
            draftKey={JSON.stringify(draft)}
            onSave={()=>updateProfile(draft)}
            sheet={photoOpen&&<PhotoSheet onClose={()=>setPhotoOpen(false)}/>}
        >
            <EditProfileForm draft={draft} errors={errors} onChange={setDraft} onChangePhoto={()=>setPhotoOpen(true)}/>
        </EditShell>
    )
}

// Upraviť profil, shared by both modes (/profile/edit and /owner/profile/edit). Back returns to the Profil it came from.
export default function EditProfilePage(){
    return <ProfileForm profile={useProfile()}/>
}

import { useState } from "react";
import { useParams } from "react-router-dom";

import { getOwnerSpot, updateOwnerSpot } from "../api/ownerSpots";
import EditShell from "../features/owner/EditShell";
import PhotoSlots from "../features/owner/PhotoSlots";
import useBack from "../hooks/useBack";
import useOwnerSpot from "../hooks/useOwnerSpot";
import { strings } from "../lib/strings";

const t=strings.owner.photosScreen

// The draft is a list of photo URLs (see PhotoSlots). The ones created here and not kept in the store are revoked when the screen closes,
// and the old ones a save drops are revoked right after it.
function PhotosForm({spot}){
    const goBack=useBack("/owner/spots/"+spot.id+"/edit")
    const [photos,setPhotos]=useState(spot.photos)

    const release=(urls)=>{
        const kept=getOwnerSpot(spot.id)?.photos??[]
        urls.forEach((url)=>{if(!kept.includes(url)) URL.revokeObjectURL(url)})
    }
    const save=async()=>{
        await updateOwnerSpot(spot.id,{photos})
        spot.photos.filter((url)=>url.startsWith("blob:")&&!photos.includes(url)).forEach((url)=>URL.revokeObjectURL(url))
    }

    return(
        <EditShell title={t.title} onBack={goBack} draftKey={photos.join("|")} saveDisabled={!photos.length} onSave={save}>
            <div className="flex flex-col gap-3 px-4 pt-5 pb-4">
                <PhotoSlots photos={photos} onChange={setPhotos} onUnmount={release}/>
                {!photos.length&&<p className="text-body-sm text-ink-muted">{t.coverMissing}</p>}
                <p className="mt-1 text-body-strong">{t.hint}</p>
            </div>
        </EditShell>
    )
}

// Fotky (15a).
export default function OwnerSpotPhotosPage(){
    const {id}=useParams()
    const spot=useOwnerSpot(id)
    const goBack=useBack("/owner/spots")
    if(!spot) return <EditShell title={t.title} onBack={goBack} missing/>
    return <PhotosForm spot={spot}/>
}

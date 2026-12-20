import { useOutletContext } from "react-router-dom";

import { updateSpotDraft } from "../api/ownerSpotDraft";
import EditShell from "../features/owner/EditShell";
import PhotoSlots from "../features/owner/PhotoSlots";
import WizardHeader from "../features/owner/WizardHeader";
import useSpotDraft from "../hooks/useSpotDraft";
import { strings } from "../lib/strings";

const t=strings.owner.wizard.photos

// Pridať miesto 4 of 5, Fotky (6d): the same three slots as the edit screen 15a (PhotoSlots), plus a remove button on a photo.
// The first photo is the cover and is required. The list is the draft, so the back arrow keeps it. A removed photo is released
// right away; the ones still in the draft are released when the flow ends (clearSpotDraft).
export default function AddSpotPhotosPage(){
    const {go,close}=useOutletContext()
    const draft=useSpotDraft()
    const photos=draft.photos

    const change=(next)=>{
        photos.filter((url)=>url.startsWith("blob:")&&!next.includes(url)).forEach((url)=>URL.revokeObjectURL(url))
        updateSpotDraft({photos:next})
    }
    return(
        <EditShell
            title={strings.owner.photosScreen.title}
            header={<WizardHeader step={4} onBack={()=>go("entry")} onClose={close}/>}
            saveLabel={strings.owner.wizard.next}
            saveDisabled={!photos.length}
            draftKey={photos.join("|")}
            onSave={()=>{}}
            onSaved={()=>go("price")}
        >
            <div className="flex flex-col gap-3 px-4 pt-6 pb-4">
                <div className="mb-3 flex flex-col gap-1.5">
                    <h1 className="text-title-wizard">{t.title}</h1>
                    <p className="text-body text-ink-muted">{t.intro}</p>
                </div>
                <PhotoSlots photos={photos} onChange={change} removable/>
                {!photos.length&&<p className="text-body-sm text-ink-muted">{strings.owner.photosScreen.coverMissing}</p>}
                <p className="mt-1 text-body-strong">{strings.owner.photosScreen.hint}</p>
            </div>
        </EditShell>
    )
}

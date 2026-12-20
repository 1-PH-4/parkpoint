import { LockClosedRegular } from "@fluentui/react-icons";
import { useState } from "react";
import { useParams } from "react-router-dom";

import { updateOwnerSpot } from "../api/ownerSpots";
import Input from "../components/Input";
import EditShell from "../features/owner/EditShell";
import useBack from "../hooks/useBack";
import useOwnerSpot from "../hooks/useOwnerSpot";
import { strings } from "../lib/strings";

const t=strings.owner.codeScreen
const MAX_DESCRIPTION=200

// The entry code is the owner's own secret: it appears only on owner screens, never to a customer before the server releases it.
// The code field exists only for a spot whose entry method is "code". Both fields are drafts until "Uložiť".
function CodeForm({spot}){
    const goBack=useBack("/owner/spots/"+spot.id+"/edit")
    const hasCode=spot.entry_method==="code"
    const [code,setCode]=useState(spot.entry_code)
    const [description,setDescription]=useState(spot.description)

    const save=()=>updateOwnerSpot(spot.id,hasCode?{entry_code:code.trim(),description}:{description})

    return(
        <EditShell title={t.title} onBack={goBack} draftKey={code+"|"+description} saveDisabled={hasCode&&!code.trim()} onSave={save}>
            <div className="flex flex-col gap-5.5 pt-5 pb-4">
                {hasCode&&(
                    <div className="flex flex-col gap-2 px-4">
                        <Input
                            label={<span className="flex items-center gap-1.5">{t.code}<LockClosedRegular fontSize={16} aria-hidden="true" className="text-ink-soft"/></span>}
                            inputMode="numeric"
                            value={code}
                            onChange={setCode}
                        />
                        <p className="text-caption text-ink-soft">{t.codeHint}</p>
                    </div>
                )}
                <div className="flex flex-col gap-2 px-4">
                    <label className="flex flex-col gap-2 text-label">
                        {t.description}
                        <span className="flex rounded-md border border-border-control bg-surface p-px shadow-card focus-within:border-2 focus-within:border-border-selected focus-within:p-0">
                            <textarea
                                value={description}
                                maxLength={MAX_DESCRIPTION}
                                rows={4}
                                onChange={(event)=>setDescription(event.target.value)}
                                className="min-h-24 w-full resize-none bg-transparent px-4 py-3 text-body text-ink outline-none"
                            />
                        </span>
                    </label>
                    <p className="text-caption text-ink-soft">{t.descriptionHint}</p>
                </div>
            </div>
        </EditShell>
    )
}

// Kód a popis (15b).
export default function OwnerSpotCodePage(){
    const {id}=useParams()
    const spot=useOwnerSpot(id)
    const goBack=useBack("/owner/spots")
    if(!spot) return <EditShell title={t.title} onBack={goBack} missing/>
    return <CodeForm spot={spot}/>
}

import { useState } from "react";
import { useParams } from "react-router-dom";

import { updateOwnerSpot } from "../api/ownerSpots";
import CodeFields from "../features/owner/CodeFields";
import EditShell from "../features/owner/EditShell";
import useBack from "../hooks/useBack";
import useOwnerSpot from "../hooks/useOwnerSpot";
import { strings } from "../lib/strings";

const t=strings.owner.codeScreen

// The code field exists only for a spot whose entry method is "code". Both fields are drafts until "Uložiť".
function CodeForm({spot}){
    const goBack=useBack("/owner/spots/"+spot.id+"/edit")
    const hasCode=spot.entry_method==="code"
    const [code,setCode]=useState(spot.entry_code)
    const [description,setDescription]=useState(spot.description)

    const save=()=>updateOwnerSpot(spot.id,hasCode?{entry_code:code.trim(),description:description.trim()}:{description:description.trim()})

    return(
        <EditShell title={t.title} onBack={goBack} draftKey={code+"|"+description} saveDisabled={hasCode&&!code.trim()} onSave={save}>
            <div className="flex flex-col gap-5.5 pt-5 pb-4">
                <CodeFields hasCode={hasCode} code={code} onCode={setCode} description={description} onDescription={setDescription}/>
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

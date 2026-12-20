import { useOutletContext } from "react-router-dom";

import { updateSpotDraft } from "../api/ownerSpotDraft";
import CodeFields from "../features/owner/CodeFields";
import EditShell from "../features/owner/EditShell";
import WizardHeader from "../features/owner/WizardHeader";
import useSpotDraft from "../hooks/useSpotDraft";
import { strings } from "../lib/strings";

const t=strings.owner.wizard.entry
// The four ways the mockup offers, with the value the backend expects (entry_method). The backend knows two more
// (barrier, visitor_registration), which the mockup does not draw, so they are not offered.
const methods=["free","code","key_or_chip","doorman"]

// A radio of the wizard (design.md, Wizard): a 22px ring, `border-strong` when off; on, an `accent` ring with a 10px `accent` dot.
function Radio({on}){
    return(
        <span aria-hidden="true" className={"flex size-5.5 flex-none items-center justify-center rounded-full border-2 "+(on?"border-accent":"border-border-strong")}>
            {on&&<span className="size-2.5 rounded-full bg-accent"/>}
        </span>
    )
}

// Pridať miesto 3 of 5, Vstup (6c): how the customer gets in, the entry code (only for "Kód") and the description.
// The description is required here because the backend requires it (the 15b edit screen can not make it empty either).
export default function AddSpotEntryPage(){
    const {go,close}=useOutletContext()
    const draft=useSpotDraft()
    const hasCode=draft.entry_method==="code"
    const ready=draft.entry_method&&draft.description.trim()&&(!hasCode||draft.entry_code.trim())

    return(
        <EditShell
            title={t.title}
            header={<WizardHeader step={3} onBack={()=>go("details")} onClose={close}/>}
            saveLabel={strings.owner.wizard.next}
            saveDisabled={!ready}
            draftKey={draft.entry_method+draft.entry_code+draft.description}
            onSave={()=>{}}
            onSaved={()=>go("photos")}
        >
            <div className="flex flex-col gap-5.5 pt-6 pb-4">
                <h1 className="px-4 text-title-wizard">{t.title}</h1>
                <div role="radiogroup" aria-label={t.title} className="border-y border-border bg-surface px-4">
                    {methods.map((method)=>(
                        <button
                            key={method}
                            type="button"
                            role="radio"
                            aria-checked={draft.entry_method===method}
                            onClick={()=>updateSpotDraft({entry_method:method})}
                            className="flex min-h-14.5 w-full items-center gap-3.5 border-b border-border py-1.5 text-left last:border-b-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                        >
                            <span className="flex flex-1 flex-col">
                                <span className="text-subhead">{t[method]}</span>
                                <span className="text-label-sm text-ink-soft">{t[method+"Hint"]}</span>
                            </span>
                            <Radio on={draft.entry_method===method}/>
                        </button>
                    ))}
                </div>
                <CodeFields
                    hasCode={hasCode}
                    code={draft.entry_code}
                    onCode={(entry_code)=>updateSpotDraft({entry_code})}
                    description={draft.description}
                    onDescription={(description)=>updateSpotDraft({description})}
                    placeholder={t.descriptionPlaceholder}
                />
            </div>
        </EditShell>
    )
}

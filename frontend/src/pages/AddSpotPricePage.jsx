import { ChevronRightRegular } from "@fluentui/react-icons";
import { Link, useOutletContext } from "react-router-dom";

import { createOwnerSpot, getRecommendedPrice } from "../api/ownerSpots";
import { hasAvailability, updateSpotDraft } from "../api/ownerSpotDraft";
import EditShell from "../features/owner/EditShell";
import PriceField from "../features/owner/PriceField";
import WizardHeader from "../features/owner/WizardHeader";
import useSpotDraft from "../hooks/useSpotDraft";
import { strings } from "../lib/strings";

const t=strings.owner.wizard.price

// Pridať miesto 5 of 5, Cena (6e): the price (the same field as 15c), the row that opens the weekly schedule and "Zverejniť miesto".
// Publishing writes the draft into the owner spots store (createOwnerSpot) and then closes the flow, with no message, like "Uložiť" in
// section 5. A failed publish shows the error block under the button, stays here and keeps the whole draft.
// Publishing needs at least one availability window: without it the button sends nothing and says what is missing.
export default function AddSpotPricePage(){
    const {go,close}=useOutletContext()
    const draft=useSpotDraft()
    const recommended=getRecommendedPrice(draft)
    // A price the owner did not touch is the recommended one, which is what the field shows.
    const price=draft.price??recommended
    const hasWindow=hasAvailability(draft)

    return(
        <EditShell
            title={t.title}
            header={<WizardHeader step={5} onBack={()=>go("photos")} onClose={close}/>}
            saveLabel={t.publish}
            blocker={hasWindow?undefined:t.availabilityMissing}
            draftKey={price+JSON.stringify(draft.weekly_windows)}
            onSave={()=>createOwnerSpot({...draft,price})}
            onSaved={close}
        >
            <div className="flex flex-col gap-5.5 pt-6 pb-4">
                <div className="flex flex-col gap-1.5 px-4">
                    <h1 className="text-title-wizard">{t.title}</h1>
                    <p className="text-body text-ink-muted">{strings.owner.priceScreen.intro}</p>
                </div>
                <PriceField initial={price} recommended={recommended} onChange={(next)=>updateSpotDraft({price:next})}/>
                <div className="flex flex-col gap-2">
                    <span className="px-4 text-label">{t.availabilityLabel}</span>
                    <div className="mx-4 rounded-md bg-surface px-4 shadow-group">
                        <Link to="/owner/spots/new/availability" className="active:bg-surface-active flex min-h-15 items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
                            <span className="flex-1 text-subhead">{t.availability}</span>
                            <span className="text-body-sm text-ink-soft">{hasWindow?strings.owner.edit.availabilitySet:t.notSet}</span>
                            <ChevronRightRegular fontSize={20} aria-hidden="true" className="text-ink-muted"/>
                        </Link>
                    </div>
                </div>
            </div>
        </EditShell>
    )
}

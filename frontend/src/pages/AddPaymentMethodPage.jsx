import { useState } from "react";

import { addPaymentMethod, validateCard } from "../api/paymentMethods";
import EditShell from "../features/owner/EditShell";
import CardForm from "../features/payments/CardForm";
import useBack from "../hooks/useBack";
import { strings } from "../lib/strings";

const t=strings.payments
const EMPTY={number:"",expiry:"",cvv:"",name:""}

// Pridať platobnú kartu (9c) at /profile/payment-methods/new.
// shortcut: raw card fields exist only in the prototype; the real app uses Stripe Elements and never touches card numbers.
// The raw fields live in this state only while the user types. The moment "Pridať kartu" is pressed the state is emptied,
// and addPaymentMethod keeps only brand, last four digits and expiry. After a failed save the user types the card again.
export default function AddPaymentMethodPage(){
    const goBack=useBack("/profile/payment-methods")
    const [draft,setDraft]=useState(EMPTY)
    // Counts the user's edits (not the emptying above), so the error block of a failed save disappears at the next edit.
    const [edits,setEdits]=useState(0)

    // Errors are shown only for a field that looks finished, so nothing turns red while the user is still typing.
    const found=validateCard(draft)
    const errors={
        number:found.number&&draft.number.replace(/\s/g,"").length===16,
        expiry:found.expiry&&draft.expiry.length===5,
    }

    const save=async()=>{
        const entered=draft
        setDraft(EMPTY)
        await addPaymentMethod(entered)
    }

    return(
        <EditShell
            title={t.add}
            onBack={goBack}
            saveLabel={t.save}
            saveError={t.saveError}
            saveDisabled={Object.keys(found).length>0}
            draftKey={String(edits)}
            onSave={save}
        >
            <CardForm draft={draft} errors={errors} onChange={(next)=>{setEdits((n)=>n+1);setDraft(next)}}/>
        </EditShell>
    )
}

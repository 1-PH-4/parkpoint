import { useState } from "react";

import Button from "../../components/Button";
import DetailHeader from "../../components/DetailHeader";
import MessageBlock from "../../components/MessageBlock";
import { ErrorState } from "../bookings/BookingStates";
import { strings } from "../../lib/strings";
import { conflictMessage } from "./conflictMessage";

const t=strings.owner

// The frame of the edit screens 15a-c: header, a scrolling body and a sticky bar with the one orange "Uložiť".
// The screen works on a draft; `onSave` (async) writes it into the store and the shell shows the result in the 11i message block:
// "Zmeny sú uložené." or the error. `draftKey` is any string that changes whenever the draft changes: the message is shown
// only for the draft it belongs to, so it disappears as soon as the owner edits again.
// `missing` (the spot does not exist) swaps the body for the error state and hides the bar.
// `owner` adds the "Majiteľ" chip to the header (the availability screens have it, 15a-c do not); `saveLabel` replaces "Uložiť".
// `sheet` is a BottomSheet to draw over the whole screen: it must sit directly in the root, which is "relative" for that reason.
export default function EditShell({title,onBack,onSave,saveLabel=t.saveLabel,saveDisabled=false,draftKey,missing=false,owner=false,sheet,children}){
    const [busy,setBusy]=useState(false)
    const [result,setResult]=useState(null)
    const shown=result&&result.key===draftKey?result.kind:null

    const save=async()=>{
        const key=draftKey
        setBusy(true)
        try{
            await onSave()
            setResult({kind:"success",key})
        }catch(error){
            setResult({kind:"error",key,text:conflictMessage(error)??t.saveError})
        }
        setBusy(false)
    }

    return(
        <div className="relative flex h-full flex-col bg-surface-muted motion-safe:animate-fade-up">
            <DetailHeader title={title} onBack={onBack} owner={owner}/>
            <div className="min-h-0 flex-1 overflow-y-auto">{missing?<ErrorState message={strings.owner.edit.notFound}/>:children}</div>
            {!missing&&(
                <div className="flex flex-none flex-col gap-3 border-t border-border bg-surface p-4">
                    {shown==="success"&&<MessageBlock kind="success">{t.saved}</MessageBlock>}
                    {shown==="error"&&<MessageBlock kind="error">{result.text}</MessageBlock>}
                    <Button disabled={saveDisabled} busy={busy} busyLabel={saveLabel} onClick={save}>{saveLabel}</Button>
                </div>
            )}
            {sheet}
        </div>
    )
}

import { useState } from "react";

import Button from "../../components/Button";
import DetailHeader from "../../components/DetailHeader";
import MessageBlock from "../../components/MessageBlock";
import { ErrorState } from "../bookings/BookingStates";
import { strings } from "../../lib/strings";
import { conflictMessage } from "./conflictMessage";

const t=strings.owner

// The frame of the edit screens 15a-c: header, a scrolling body and a sticky bar with the one orange "Uložiť".
// The screen works on a draft; `onSave` (async) writes it into the store. On success the shell just leaves the screen (`onBack`),
// with no message; on failure it shows the error in the 11i message block. `draftKey` is any string that changes whenever the draft
// changes: the error is shown only for the draft it belongs to, so it disappears as soon as the owner edits again.
// With the keyboard open the body gets shorter (pb-keyboard), so the sticky bar sits on the keyboard and every field can be scrolled into view.
// `missing` (the spot does not exist) swaps the body for the error state and hides the bar.
// `owner` adds the "Majiteľ" chip to the header (the availability screens have it, 15a-c do not); `saveLabel` replaces "Uložiť"; `saveError` and `notFound` replace the text of the error block and of the missing state.
// `blocker` is a reason the save cannot run yet: the button stays as it is, a press shows the reason and nothing is saved.
// `sheet` is a BottomSheet to draw over the whole screen: it must sit directly in the root, which is "relative" for that reason.
// The add-a-spot wizard uses the same frame: `header` replaces the detail header (the wizard has its own, with the progress segments)
// and `onSaved` is where a successful save goes when that is not "back" (the next step, or the end of the flow).
// `plain` makes it one white screen with no line above the bar (Upraviť profil).
export default function EditShell({title,onBack,onSave,onSaved,header,saveLabel=t.saveLabel,saveDisabled=false,blocker,saveError=t.saveError,notFound=strings.owner.edit.notFound,draftKey,missing=false,owner=false,sheet,plain=false,children}){
    const [busy,setBusy]=useState(false)
    const [failed,setFailed]=useState(null) // {key,text}
    const shown=failed&&failed.key===draftKey?failed:null
    const [blocked,setBlocked]=useState(false) // the button was pressed while there was a blocker

    const save=async()=>{
        if(blocker){
            setBlocked(true)
            return
        }
        const key=draftKey
        setBusy(true)
        try{
            await onSave()
            const done=onSaved??onBack
            done()
            return
        }catch(error){
            setFailed({key,text:conflictMessage(error)??saveError})
        }
        setBusy(false)
    }

    return(
        <div className={"relative flex h-full flex-col pb-keyboard motion-safe:animate-fade-up "+(plain?"bg-surface":"bg-surface-muted")}>
            {header??<DetailHeader title={title} onBack={onBack} owner={owner}/>}
            <div className="min-h-0 flex-1 overflow-y-auto">{missing?<ErrorState message={notFound}/>:children}</div>
            {!missing&&(
                <div className={"flex flex-none flex-col gap-3 bg-surface px-4 pt-4 pb-sheet "+(header?"relative z-10 shadow-bar-up":plain?"":"border-t border-border")}>
                    {shown&&<MessageBlock kind="error">{shown.text}</MessageBlock>}
                    {blocked&&blocker&&<MessageBlock kind="error">{blocker}</MessageBlock>}
                    <Button disabled={saveDisabled} busy={busy} busyLabel={saveLabel} onClick={save}>{saveLabel}</Button>
                </div>
            )}
            {sheet}
        </div>
    )
}

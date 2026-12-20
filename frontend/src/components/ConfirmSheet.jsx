import { useRef } from "react";

import BottomSheet from "./BottomSheet";
import Button from "./Button";

// A question that rises from the bottom, with what will happen and the two buttons that decide, side by side at the right
// (the confirm a little wider than the cancel) (the drag handle of the spot
// and filter sheets, no X). It is a BottomSheet, so it fills the closest "relative" parent and closes by a tap on the scrim,
// by dragging down, by Escape or by the cancel button. `onAnswer(true)` comes after the confirm button, `onAnswer(false)` after
// any other way of closing, once the closing animation has finished. Nothing happens before the confirm button is pressed.
export default function ConfirmSheet({title,cancelLabel,confirmLabel,onAnswer,children}){
    const confirmed=useRef(false)
    return(
        <BottomSheet title={title} handle onClose={()=>onAnswer(confirmed.current)}>
            {(close)=>(
                <div className="flex flex-col gap-3 pt-2">
                    <div className="flex flex-col gap-2 text-body text-ink-muted">{children}</div>
                    <div className="mt-3 flex justify-end gap-3">
                        <Button variant="text" className="h-14 flex-none px-6 border border-border-control" onClick={close}>{cancelLabel}</Button>
                        <Button
                            variant="danger"
                            className="flex-none px-8"
                            onClick={()=>{
                                confirmed.current=true
                                close()
                            }}
                        >
                            {confirmLabel}
                        </Button>
                    </div>
                </div>
            )}
        </BottomSheet>
    )
}

import { useState } from "react";
import { CameraRegular, DeleteRegular, ImageMultipleRegular, ImageRegular } from "@fluentui/react-icons";

import BottomSheet from "../../components/BottomSheet";
import Button from "../../components/Button";
import { strings } from "../../lib/strings";

const t=strings.photo

function OptionRow({icon:Icon,label,onClick}){
    return(
        <button
            type="button"
            onClick={onClick}
            className="flex h-16 w-full items-center gap-3 border-b border-border text-left text-body last:border-b-0 active:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
            <Icon fontSize={24} aria-hidden="true" className="shrink-0 text-ink-muted"/>
            {label}
        </button>
    )
}

// "Zmeniť fotografiu": one sheet with two steps. "options" is the choice (6d), "preview" the picture before saving (6e).
// Nothing is picked or saved for real: a gray disc stands in for the photo.
export default function PhotoSheet({onClose}){
    const [step,setStep]=useState("options")
    const preview=step==="preview"
    return(
        <BottomSheet handle title={preview?t.previewTitle:t.title} onClose={onClose}>
            {preview?(
                <div className="flex flex-col items-center pt-4">
                    <div className="flex size-40 items-center justify-center rounded-full bg-surface-sunken">
                        <ImageRegular fontSize={40} aria-hidden="true" className="text-border-strong"/>
                    </div>
                    <p className="mt-2 text-caption text-ink-muted">{t.previewHint}</p>
                    <div className="mt-6 flex w-full flex-col gap-2">
                        <Button>{t.save}</Button>
                        <Button variant="text" onClick={()=>setStep("options")}>{t.chooseOther}</Button>
                    </div>
                </div>
            ):(
                <div className="flex flex-col pt-2">
                    <OptionRow icon={ImageMultipleRegular} label={t.gallery} onClick={()=>setStep("preview")}/>
                    <OptionRow icon={CameraRegular} label={t.camera} onClick={()=>setStep("preview")}/>
                    <OptionRow icon={DeleteRegular} label={t.remove}/>
                </div>
            )}
        </BottomSheet>
    )
}

import { useEffect, useRef, useState } from "react";
import { CameraRegular, DeleteRegular, ImageMultipleRegular } from "@fluentui/react-icons";

import { removeProfilePhoto, setProfilePhoto } from "../../api/profile";
import BottomSheet from "../../components/BottomSheet";
import Button from "../../components/Button";
import { strings } from "../../lib/strings";

const t=strings.photo

function OptionRow({icon:Icon,label,onClick,danger=false}){
    return(
        <button
            type="button"
            onClick={onClick}
            className={"flex h-16 w-full items-center gap-3 border-b border-border text-left text-body last:border-b-0 active:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink "+(danger?"text-danger":"")}
        >
            <Icon fontSize={24} aria-hidden="true" className={"shrink-0 "+(danger?"text-danger":"text-ink-muted")}/>
            {label}
        </button>
    )
}

// "Zmeniť fotografiu": one sheet with two steps. "options" is the choice (7d), "preview" the picture before saving (7e).
// A picked file becomes an object URL (a temporary address of the file inside the browser). It is released again when the user
// picks another one or leaves without saving; once saved, the store owns it and releases it when the photo is replaced.
// Two hidden file inputs do the picking: the one with `capture` opens the camera on a phone, the other the gallery.
// They sit outside the BottomSheet so its focus trap does not count them.
export default function PhotoSheet({onClose}){
    const [picked,setPicked]=useState(null)
    const pickedRef=useRef(null)
    const galleryRef=useRef(null)
    const cameraRef=useRef(null)

    // Release a picture that was never saved (the sheet closes, or the component unmounts).
    useEffect(()=>()=>{
        if(pickedRef.current) URL.revokeObjectURL(pickedRef.current)
    },[])

    const choose=(url)=>{
        if(pickedRef.current) URL.revokeObjectURL(pickedRef.current)
        pickedRef.current=url
        setPicked(url)
    }

    const onFile=(event)=>{
        const file=event.target.files[0]
        event.target.value="" // so picking the same file again still fires onChange
        if(file&&file.type.startsWith("image/")) choose(URL.createObjectURL(file))
    }

    const save=(close)=>{
        setProfilePhoto(picked)
        pickedRef.current=null // handed over to the store: do not revoke it on unmount
        close()
    }

    const remove=(close)=>{
        removeProfilePhoto()
        close()
    }

    return(
        <>
            <input ref={galleryRef} type="file" accept="image/*" onChange={onFile} className="hidden" tabIndex={-1} aria-hidden="true"/>
            <input ref={cameraRef} type="file" accept="image/*" capture="user" onChange={onFile} className="hidden" tabIndex={-1} aria-hidden="true"/>
            <BottomSheet handle title={picked?t.previewTitle:t.title} onClose={onClose}>
                {(close)=>picked?(
                    <div className="flex flex-col items-center pt-4">
                        <img src={picked} alt="" className="size-40 rounded-full object-cover"/>
                        <p className="mt-2 text-caption text-ink-muted">{t.previewHint}</p>
                        <div className="mt-6 flex w-full flex-col gap-2">
                            <Button onClick={()=>save(close)}>{t.save}</Button>
                            <Button variant="text" onClick={()=>choose(null)}>{t.chooseOther}</Button>
                        </div>
                    </div>
                ):(
                    <div className="flex flex-col pt-2">
                        <OptionRow icon={ImageMultipleRegular} label={t.gallery} onClick={()=>galleryRef.current.click()}/>
                        <OptionRow icon={CameraRegular} label={t.camera} onClick={()=>cameraRef.current.click()}/>
                        <OptionRow icon={DeleteRegular} label={t.remove} danger onClick={()=>remove(close)}/>
                    </div>
                )}
            </BottomSheet>
        </>
    )
}

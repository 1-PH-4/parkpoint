import { useEffect, useRef, useState } from "react";
import { CameraRegular, DeleteRegular, ImageMultipleRegular } from "@fluentui/react-icons";

import { getProfile, removeProfilePhoto, setProfilePhoto } from "../../api/profile";
import BottomSheet from "../../components/BottomSheet";
import Button from "../../components/Button";
import { strings } from "../../lib/strings";
import { cropSquare } from "./cropMath";
import PhotoCropper, { FRAME } from "./PhotoCropper";

const t=strings.photo

const OUTPUT_SIZE=512 // the saved photo is at most this many pixels wide and high
const NO_CROP={zoom:1,x:0,y:0}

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
// picks another one or leaves the sheet. What gets saved is a new, cropped copy with its own object URL: the store owns that one
// and releases it when the photo is replaced.
// Two hidden file inputs do the picking: the one with `capture` opens the camera on a phone, the other the gallery.
// They sit outside the BottomSheet so its focus trap does not count them.
export default function PhotoSheet({onClose}){
    const [picked,setPicked]=useState(null)
    // Read once, when the sheet opens: after "Odstrániť" the row must not vanish while the sheet is still sliding out.
    const [hasPhoto]=useState(()=>Boolean(getProfile().photo_url))
    const [crop,setCrop]=useState(NO_CROP)
    const [saving,setSaving]=useState(false)
    const imgRef=useRef(null)
    const pickedRef=useRef(null)
    const galleryRef=useRef(null)
    const cameraRef=useRef(null)

    // Release the picked picture (the sheet closes, or the component unmounts).
    useEffect(()=>()=>{
        if(pickedRef.current) URL.revokeObjectURL(pickedRef.current)
    },[])

    const choose=(url)=>{
        if(pickedRef.current) URL.revokeObjectURL(pickedRef.current)
        pickedRef.current=url
        setPicked(url)
        setCrop(NO_CROP)
    }

    const onFile=(event)=>{
        const file=event.target.files[0]
        event.target.value="" // so picking the same file again still fires onChange
        if(file&&file.type.startsWith("image/")) choose(URL.createObjectURL(file))
    }

    // Draws the square inside the circle onto a canvas (an off-screen drawing surface) and saves that as a JPEG.
    const save=(close)=>{
        const img=imgRef.current
        if(!img.naturalWidth) return // not loaded yet
        setSaving(true)
        const {sx,sy,side}=cropSquare(crop,img.naturalWidth,img.naturalHeight,FRAME)
        const canvas=document.createElement("canvas")
        canvas.width=canvas.height=Math.min(OUTPUT_SIZE,Math.round(side))
        const context=canvas.getContext("2d")
        // JPEG has no transparency: without a background a transparent PNG would turn black.
        context.fillStyle=getComputedStyle(document.documentElement).getPropertyValue("--color-surface")
        context.fillRect(0,0,canvas.width,canvas.height)
        context.drawImage(img,sx,sy,side,side,0,0,canvas.width,canvas.height)
        // toBlob turns the drawing into a file in the background and calls us when it is ready.
        canvas.toBlob((blob)=>{
            if(!blob) return setSaving(false)
            setProfilePhoto(URL.createObjectURL(blob))
            close()
        },"image/jpeg",0.9)
    }

    const remove=(close)=>{
        removeProfilePhoto()
        close()
    }

    return(
        <>
            <input ref={galleryRef} type="file" accept="image/*" onChange={onFile} className="hidden" tabIndex={-1} aria-hidden="true"/>
            <input ref={cameraRef} type="file" accept="image/*" capture="user" onChange={onFile} className="hidden" tabIndex={-1} aria-hidden="true"/>
            <BottomSheet handle title={picked?t.previewTitle:t.title} locked={saving} onClose={onClose}>
                {(close)=>picked?(
                    <div className="flex flex-col items-center pt-4">
                        <PhotoCropper key={picked} src={picked} imgRef={imgRef} crop={crop} onChange={setCrop}/>
                        <p className="mt-2 text-caption text-ink-muted">{t.previewHint}</p>
                        <div className="mt-6 flex w-full flex-col gap-2">
                            <Button busy={saving} busyLabel={t.save} onClick={()=>save(close)}>{t.save}</Button>
                            <Button variant="text" disabled={saving} onClick={()=>choose(null)}>{t.chooseOther}</Button>
                        </div>
                    </div>
                ):(
                    <div className="flex flex-col pt-2">
                        <OptionRow icon={ImageMultipleRegular} label={t.gallery} onClick={()=>galleryRef.current.click()}/>
                        <OptionRow icon={CameraRegular} label={t.camera} onClick={()=>cameraRef.current.click()}/>
                        {hasPhoto&&<OptionRow icon={DeleteRegular} label={t.remove} danger onClick={()=>remove(close)}/>}
                    </div>
                )}
            </BottomSheet>
        </>
    )
}

import { CameraRegular, DismissRegular, EditRegular } from "@fluentui/react-icons";
import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";

import { getOwnerSpot, updateOwnerSpot } from "../api/ownerSpots";
import EditShell from "../features/owner/EditShell";
import useBack from "../hooks/useBack";
import useOwnerSpot from "../hooks/useOwnerSpot";
import { strings } from "../lib/strings";

const t=strings.owner.photosScreen
const MAX_PHOTOS=3
const roundButton="absolute flex size-6.5 items-center justify-center rounded-full bg-surface text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"

// One photo: the cover is the big one. Two small round buttons: replace (bottom right) and remove (top right).
function Photo({url,cover,onReplace,onRemove}){
    return(
        <div className={"relative overflow-hidden rounded-lg bg-surface-sunken "+(cover?"h-50":"h-37.5")}>
            <img src={url} alt={t.photoAlt} className="size-full object-cover"/>
            {cover&&<span className="absolute top-2.5 left-2.5 flex h-6.5 items-center rounded-full bg-chip-on-photo px-2.5 text-caption font-bold text-on-ink">{t.cover}</span>}
            <button type="button" aria-label={t.remove} onClick={onRemove} className={roundButton+" top-2.5 right-2.5"}>
                <DismissRegular fontSize={14} aria-hidden="true"/>
            </button>
            <button type="button" aria-label={t.replace} onClick={onReplace} className={roundButton+" right-2.5 bottom-2.5"}>
                <EditRegular fontSize={14} aria-hidden="true"/>
            </button>
        </div>
    )
}

// An empty slot: dashed edge and a camera (design.md, owner photo slot).
function EmptySlot({label,cover,onClick}){
    return(
        <button type="button" onClick={onClick} className={"flex flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-border-strong text-ink-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink "+(cover?"h-50":"h-37.5")}>
            <CameraRegular fontSize={24} aria-hidden="true"/>
            <span className="text-label">{label}</span>
        </button>
    )
}

// The draft is a list of photo URLs. A new photo is only a local preview (an object URL), nothing is uploaded:
// shortcut: the store keeps the object URL (lost on reload); becomes an upload with the backend.
// Object URLs hold memory until revoked: the ones created here and not kept in the store are revoked when the screen closes,
// and the old ones a save drops are revoked right after it.
function PhotosForm({spot}){
    const goBack=useBack("/owner/spots/"+spot.id+"/edit")
    const [photos,setPhotos]=useState(spot.photos)
    const input=useRef(null)
    const target=useRef(null) // index to replace, or null to add
    const created=useRef(new Set())

    useEffect(()=>{
        const urls=created.current
        return()=>{
            const kept=getOwnerSpot(spot.id)?.photos??[]
            urls.forEach((url)=>{if(!kept.includes(url)) URL.revokeObjectURL(url)})
        }
    },[spot.id])

    const pick=(index)=>{
        target.current=index
        input.current.click()
    }
    const picked=(event)=>{
        const file=event.target.files[0]
        event.target.value=""
        if(!file) return
        const url=URL.createObjectURL(file)
        created.current.add(url)
        setPhotos((list)=>target.current===null?[...list,url].slice(0,MAX_PHOTOS):list.map((old,i)=>i===target.current?url:old))
    }
    const remove=(index)=>setPhotos((list)=>list.filter((_,i)=>i!==index))

    const save=async()=>{
        await updateOwnerSpot(spot.id,{photos})
        spot.photos.filter((url)=>url.startsWith("blob:")&&!photos.includes(url)).forEach((url)=>URL.revokeObjectURL(url))
    }

    const slot=(index)=>{
        if(photos[index]) return <Photo key={photos[index]} url={photos[index]} cover={index===0} onReplace={()=>pick(index)} onRemove={()=>remove(index)}/>
        if(index===photos.length) return <EmptySlot key="add" cover={index===0} label={index===0?t.addCover:t.add} onClick={()=>pick(null)}/>
        return null
    }

    return(
        <EditShell title={t.title} onBack={goBack} draftKey={photos.join("|")} saveDisabled={!photos.length} onSave={save}>
            <div className="flex flex-col gap-3 px-4 pt-5 pb-4">
                {slot(0)}
                <div className="grid grid-cols-2 gap-3">{slot(1)}{slot(2)}</div>
                {!photos.length&&<p className="text-body-sm text-ink-muted">{t.coverMissing}</p>}
                <p className="mt-1 text-body-strong">{t.hint}</p>
                <input ref={input} type="file" accept="image/*" hidden onChange={picked}/>
            </div>
        </EditShell>
    )
}

// Fotky (15a).
export default function OwnerSpotPhotosPage(){
    const {id}=useParams()
    const spot=useOwnerSpot(id)
    const goBack=useBack("/owner/spots")
    if(!spot) return <EditShell title={t.title} onBack={goBack} missing/>
    return <PhotosForm spot={spot}/>
}

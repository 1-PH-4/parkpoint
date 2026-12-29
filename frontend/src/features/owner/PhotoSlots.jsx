import { CameraRegular, DismissRegular, EditRegular } from "@fluentui/react-icons";
import { useEffect, useRef } from "react";

import { strings } from "../../lib/strings";

const t=strings.owner.photosScreen
const MAX_PHOTOS=3
const roundButton="press absolute flex size-6.5 items-center justify-center rounded-full bg-surface text-ink shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"

// One photo: the cover is the big one. One small round button, replace (bottom right). In the edit screen (15a) a photo is replaced,
// never removed; the add-a-spot wizard (6d) passes `onRemove`, which adds a second round button (top right).
export function Photo({url,cover,onReplace,onRemove}){
    return(
        <div className={"relative overflow-hidden rounded-lg bg-surface-sunken "+(cover?"h-50":"h-37.5")}>
            <img src={url} alt={t.photoAlt} className="size-full object-cover"/>
            {cover&&<span className="absolute top-2.5 left-2.5 flex h-6.5 items-center rounded-full bg-chip-on-photo px-2.5 text-caption font-bold text-on-ink">{t.cover}</span>}
            {onRemove&&(
                <button type="button" aria-label={t.remove} onClick={onRemove} className={roundButton+" top-2.5 right-2.5"}>
                    <DismissRegular fontSize={14} aria-hidden="true"/>
                </button>
            )}
            <button type="button" aria-label={t.replace} onClick={onReplace} className={roundButton+" right-2.5 bottom-2.5"}>
                <EditRegular fontSize={14} aria-hidden="true"/>
            </button>
        </div>
    )
}

// An empty slot: dashed edge and a camera (design.md, owner photo slot). `height` (a class) replaces the cover / small height,
// for a screen whose filled photo has another height (the vehicle photo).
// `solid` is the wizard's slot: a grey surface with a soft shadow in place of the dashed edge.
export function EmptySlot({label,cover,height,solid,onClick}){
    const look=solid?"press-slot bg-border shadow-photo-slot":"press border-2 border-dashed border-border-strong"
    return(
        <button type="button" onClick={onClick} className={look+" flex flex-col items-center justify-center gap-1 rounded-lg text-ink-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink "+(height??(cover?"h-50":"h-37.5"))}>
            <CameraRegular fontSize={24} aria-hidden="true"/>
            <span className="text-label">{label}</span>
        </button>
    )
}

// The three photo slots and the hidden file input, shared by the edit screen (15a) and the wizard (6d).
// The screen owns the list (`photos`, an array of URLs, the first is the cover) and `onChange(newList)` gets the new one.
// A new photo is only a local preview (an object URL), nothing is uploaded:
// shortcut: the store keeps the object URL (lost on reload); becomes an upload with the backend.
// Object URLs hold memory until revoked: `onUnmount(created)` gets the ones made here when the screen closes, and the screen revokes
// those that did not reach a store.
export default function PhotoSlots({photos,onChange,onUnmount,removable=false}){
    const input=useRef(null)
    const target=useRef(null) // index to replace, or null to add
    const created=useRef(new Set())
    // The latest callback, kept in a ref so the cleanup below runs only when the screen closes, not on every render.
    const latest=useRef(onUnmount)
    useEffect(()=>{
        latest.current=onUnmount
    })

    useEffect(()=>{
        const urls=created.current
        return()=>latest.current?.(urls)
    },[])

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
        onChange(target.current===null?[...photos,url].slice(0,MAX_PHOTOS):photos.map((old,i)=>i===target.current?url:old))
    }
    const remove=(index)=>onChange(photos.filter((_,i)=>i!==index))

    const slot=(index)=>{
        if(photos[index]) return <Photo key={photos[index]} url={photos[index]} cover={index===0} onReplace={()=>pick(index)} onRemove={removable?()=>remove(index):undefined}/>
        // Always three slots: the empty ones are all "add" slots, and a new photo takes the first free one.
        return <EmptySlot key={"add"+index} cover={index===0} solid={removable} label={index===0?t.addCover:t.add} onClick={()=>pick(null)}/>
    }

    return(
        <>
            {slot(0)}
            <div className="grid grid-cols-2 gap-3">{slot(1)}{slot(2)}</div>
            <input ref={input} type="file" accept="image/*" hidden onChange={picked}/>
        </>
    )
}

export {MAX_PHOTOS}

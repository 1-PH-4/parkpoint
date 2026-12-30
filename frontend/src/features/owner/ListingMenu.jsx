import { useEffect, useRef } from "react";

const item="flex min-h-12 w-full items-center gap-3 px-4 text-left text-button-sm active:bg-surface-active focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink"

// The row menu of a card (spot cards 5b, vehicle cards 8b, payment cards 9b), anchored under the menu button of the card,
// right edges aligned. `items` is a list of {key, label, icon, onClick, danger}; `label` names the menu for a screen reader.
// It closes on Escape and on a tap outside it. A tap on a menu button is left to that button, otherwise it would close and reopen at once.
export default function ListingMenu({items,label,onClose}){
    const ref=useRef(null)

    useEffect(()=>{
        ref.current.querySelector("button").focus({preventScroll:true})
        const outside=(event)=>{
            if(!ref.current.contains(event.target)&&!event.target.closest("[aria-haspopup='menu']")) onClose()
        }
        const escape=(event)=>{if(event.key==="Escape") onClose()}
        document.addEventListener("pointerdown",outside)
        document.addEventListener("keydown",escape)
        return()=>{
            document.removeEventListener("pointerdown",outside)
            document.removeEventListener("keydown",escape)
        }
    },[onClose])

    return(
        <div ref={ref} role="menu" aria-label={label} className="absolute top-15 right-3 z-10 w-60 overflow-hidden rounded-md bg-surface shadow-map">
            {items.map(({key,label:text,icon:Icon,onClick,danger})=>(
                <button key={key} type="button" role="menuitem" onClick={onClick} className={item+" border-b border-border last:border-b-0"+(danger?" text-danger":"")}>
                    <Icon fontSize={20} aria-hidden="true"/>
                    {text}
                </button>
            ))}
        </div>
    )
}

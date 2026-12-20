import { useEffect, useRef } from "react";
import { DeleteRegular, EditRegular } from "@fluentui/react-icons";

import { strings } from "../../lib/strings";

const t=strings.owner.menu
const item="flex min-h-12 w-full items-center gap-3 px-4 text-left text-button-sm active:bg-surface-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink"

// The row menu of a listing card (5b): two actions, anchored under the menu button of the card, right edges aligned.
// It closes on Escape and on a tap outside it. A tap on a menu button is left to that button, otherwise it would close and reopen at once.
export default function ListingMenu({onEdit,onDelete,onClose}){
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
        <div ref={ref} role="menu" aria-label={strings.owner.spotOptions} className="absolute top-15 right-3 z-10 w-60 overflow-hidden rounded-md bg-surface shadow-map">
            <button type="button" role="menuitem" onClick={onEdit} className={item+" border-b border-border"}>
                <EditRegular fontSize={20} aria-hidden="true"/>
                {t.edit}
            </button>
            <button type="button" role="menuitem" onClick={onDelete} className={item+" text-danger"}>
                <DeleteRegular fontSize={20} aria-hidden="true"/>
                {t.delete}
            </button>
        </div>
    )
}

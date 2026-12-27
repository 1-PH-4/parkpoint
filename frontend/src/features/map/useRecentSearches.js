import { useState } from "react";

import { isPosition } from "./mapPosition";

const KEY="parkpoint.recentSearches";
const MAX=5;

const isSame=(a,b)=>a.name===b.name&&a.location===b.location;

// localStorage can be edited or broken by anything, so every item is checked.
function load(){
    try{
        const items=JSON.parse(localStorage.getItem(KEY))
        return Array.isArray(items)
            ?items.filter((item)=>typeof item?.name==="string"&&isPosition(item.position)).slice(0,MAX)
            :[]
    }catch{
        return []
    }
}

function save(items){
    try{
        localStorage.setItem(KEY,JSON.stringify(items))
    }catch{
        // Storage full or blocked: history just lasts until reload.
    }
}

// For signing out. The state of the hook lives only while a map screen is mounted, and the next one loads from storage.
export function clearRecentSearches(){
    try{
        localStorage.removeItem(KEY)
    }catch{
        // Storage blocked: nothing could be saved there either.
    }
}

export default function useRecentSearches(){
    const [recent,setRecent]=useState(load)

    const update=(items)=>{
        setRecent(items)
        save(items)
    }

    // Newest first, no duplicates, at most MAX.
    const addRecent=(place)=>update([place,...recent.filter((item)=>!isSame(item,place))].slice(0,MAX))
    const clearRecent=()=>update([])

    return{recent,addRecent,clearRecent}
}

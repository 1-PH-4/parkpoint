import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { InfoRegular } from "@fluentui/react-icons";

import { strings } from "../../lib/strings";

// Visible for 5 seconds after the tiles are on screen, then collapses; the info button brings it back.
const SHOW_MS=5000

// Shown on its own only the first time in an app session. A plain module variable lives as long as the page,
// so it survives leaving and re-entering the map screen but resets on a full reload (no localStorage, by design).
let shownThisSession=false
// closedFor value meaning "collapsed until the user taps the button" (no real map is ever the string "all").
const ALL="all"

// Info button + the attribution text. The text is MapLibre's own control (so the wording and links stay exactly
// as the style provides them): useMapInstance still adds it, and here we only move its element into our chip.
// Rendered as a fragment-like wrapper (`contents`) so MapControls can lay it out in the same row as the locate button.
export default function MapAttribution({map,ready}){
    // Remember which map the text was closed for: a new map (after a retry) is a different object, so it shows again by itself.
    // On a later visit to the map screen it starts collapsed (ALL).
    const [closedFor,setClosedFor]=useState(shownThisSession?ALL:null)
    const open=closedFor!==ALL&&closedFor!==map
    // The text fades in together with the map, only on that first showing; the info button brings it back at once.
    const [fading,setFading]=useState(!shownThisSession)
    const wrapRef=useRef(null)
    const chipRef=useRef(null)

    // Move MapLibre's attribution element into our chip (it is removed together with the map).
    useEffect(()=>{
        const element=map?.getContainer().querySelector(".maplibregl-ctrl-attrib")
        if(element&&chipRef.current) chipRef.current.appendChild(element)
    },[map])

    // The timer starts when the map is ready, not on mount, and is cleared on unmount or on any change.
    useEffect(()=>{
        if(!ready||!open) return
        const timer=setTimeout(()=>setClosedFor(map),SHOW_MS)
        return ()=>clearTimeout(timer)
    },[ready,open,map])

    // A tap anywhere outside the button and the text closes it.
    useEffect(()=>{
        if(!open) return
        const close=(event)=>{
            if(!wrapRef.current.contains(event.target)) setClosedFor(map)
        }
        document.addEventListener("pointerdown",close)
        return ()=>document.removeEventListener("pointerdown",close)
    },[open,map])

    const show=ready&&open

    // Once it has really been on screen, later visits start collapsed.
    useEffect(()=>{
        if(show) shownThisSession=true
    },[show])

    // A wrapped box keeps the full available width, which leaves empty space after the last word of line 1.
    // So we cut the chip right where the text before the word "Data" ends (the wording is MapLibre's):
    // line 1 is "... © OpenMapTiles" and "Data from OpenStreetMap" wraps whole to line 2.
    // If that text does not fit on one line (very narrow screen), the chip keeps its natural width.
    // Measured once per show; a window resize while it is open is not handled.
    useLayoutEffect(()=>{
        const chip=chipRef.current
        if(!show||!chip) return
        chip.style.width=""
        const walker=document.createTreeWalker(chip,NodeFilter.SHOW_TEXT)
        for(let node=walker.nextNode();node;node=walker.nextNode()){
            const at=node.data.indexOf("Data from")
            if(at<0) continue
            let end=at
            while(end>0&&/\s/.test(node.data[end-1])) end--
            const range=document.createRange()
            range.setStart(chip,0)
            range.setEnd(node,end)
            const box=chip.getBoundingClientRect()
            const rects=[...range.getClientRects()].filter((r)=>r.width>0)
            // Everything before "Data" must sit on the first line, otherwise the measurement is meaningless.
            if(rects.length>0&&rects.every((r)=>r.top<box.top+16)){
                chip.style.width=Math.ceil(Math.max(...rects.map((r)=>r.right))-box.left)+9+"px"
            }
            return
        }
    },[show,map])

    return(
        <div ref={wrapRef} className="contents">
            <button
                type="button"
                onClick={()=>setClosedFor(open?map:null)}
                aria-label={strings.map.attribution}
                aria-expanded={show}
                className="press pointer-events-auto flex size-touch shrink-0 items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
                <span className="flex size-7 items-center justify-center rounded-full bg-surface text-ink-muted shadow-map-button">
                    <InfoRegular fontSize={16} aria-hidden="true"/>
                </span>
            </button>
            {/* Always mounted (only hidden), so MapLibre's element stays in it. min-w-0 lets it shrink before the locate button. */}
            <div
                ref={chipRef}
                onAnimationEnd={()=>setFading(false)}
                className={"map-attribution pointer-events-auto min-w-0 rounded-xs bg-surface/70 px-2 py-1 text-caption text-ink-muted "+(show?"":"hidden ")+(fading?"motion-safe:animate-fade-in":"")}
            />
        </div>
    )
}

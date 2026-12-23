import { useId } from "react";

import SpotPin from "../map/SpotPin";

// Written out in full: Tailwind finds classes by reading the source as text.
const tones={
    light:{
        ground:"fill-preview-light-ground",park:"fill-preview-light-park",street:"stroke-preview-light-street",road:"stroke-preview-light-road",
        card:"fill-preview-light-card stroke-preview-light-edge",photo:"fill-preview-light-photo",line:"fill-preview-light-line",subline:"fill-preview-light-subline",
    },
    dark:{
        ground:"fill-preview-dark-ground",park:"fill-preview-dark-park",street:"stroke-preview-dark-street",road:"stroke-preview-dark-road",
        card:"fill-preview-dark-card stroke-preview-dark-edge",photo:"fill-preview-dark-photo",line:"fill-preview-dark-line",subline:"fill-preview-dark-subline",
    },
}

// A small map with a card, in one tone.
function Scene({tone}){
    const c=tones[tone]
    return(
        <>
            <rect width="100" height="128" className={c.ground}/>
            <path d="M-16.6 31.5L20 26.8L24.5 74.2L-12.1 78.9ZM46.7 23.4L85.2 18.5L89.7 65.9L51.1 70.9Z" className={c.park}/>
            <path d="M-5 30L105 16M-5 108L105 94M17 -5L30 133M83 -5L96 133" fill="none" strokeWidth="3" className={c.street}/>
            <path d="M-5 78L105 64M44 -5L57 133" fill="none" strokeWidth="5.5" className={c.road}/>
            <rect x="8" y="96" width="84" height="24" rx="7" strokeWidth=".75" className={c.card}/>
            <path d="M15 96H32V120H15A7 7 0 0 1 8 113V103A7 7 0 0 1 15 96Z" className={c.photo}/>
            <rect x="38" y="102.5" width="42" height="4" rx="2" className={c.line}/>
            <rect x="38" y="110" width="26" height="3.5" rx="1.75" className={c.subline}/>
        </>
    )
}

// The drawing of one appearance. "system" is the light one with its right half dark.
export default function ThemePreview({theme}){
    const clipId="theme-half-"+useId().replaceAll(":","")
    return(
        <svg viewBox="0 0 100 128" aria-hidden="true" className="block h-auto w-full">
            <Scene tone={theme==="dark"?"dark":"light"}/>
            {theme==="system"&&(
                <>
                    <clipPath id={clipId}><rect x="50" width="50" height="128"/></clipPath>
                    <g clipPath={"url(#"+clipId+")"}><Scene tone="dark"/></g>
                </>
            )}
            <g transform="translate(34 32)"><SpotPin width={33} height={39.33} shade={false}/></g>
        </svg>
    )
}

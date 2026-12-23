// The two drawings of the "Typ mapy" sheet: the same place once as a map and once from above. Given by the design, kept as drawn.
export function DefaultPreview(){
    return(
        <svg viewBox="0 0 80 80" aria-hidden="true" className="size-full">
                <rect x="0" y="0" width="80" height="80" rx="0" className="fill-preview-street"/>
            <g transform="rotate(-14 40 40)">
                <rect x="-20" y="-20" width="47" height="49" rx="4" className="fill-preview-ground"/>
                <rect x="41" y="-20" width="60" height="49" rx="4" className="fill-preview-park"/>
                <rect x="-20" y="38" width="47" height="60" rx="4" className="fill-preview-ground"/>
                <rect x="41" y="38" width="24" height="60" rx="4" className="fill-preview-ground"/>
                <rect x="70" y="38" width="40" height="60" rx="4" className="fill-preview-ground"/>
                <path d="M41 22C52 20 56 8 70 6S86 0 92-6" fill="none" className="stroke-preview-ground" strokeWidth="2.6"/>
                <path d="M60 17c4-4 11-3 13 0s-1 7-6 7-10-4-7-7Z" className="fill-preview-water"/>
                <rect x="4" y="4" width="18" height="9" rx="1.5" className="fill-preview-building"/>
                <rect x="4" y="17" width="8" height="8" rx="1.5" className="fill-preview-building"/>
                <rect x="15" y="17" width="7" height="8" rx="1.5" className="fill-preview-building"/>
                <rect x="-4" y="43" width="26" height="8" rx="1.5" className="fill-preview-building"/>
                <rect x="3" y="55" width="8" height="16" rx="1.5" className="fill-preview-building"/>
                <rect x="14" y="55" width="8" height="9" rx="1.5" className="fill-preview-building"/>
                <rect x="45" y="43" width="16" height="10" rx="1.5" className="fill-preview-building"/>
                <rect x="45" y="57" width="7" height="9" rx="1.5" className="fill-preview-building"/>
                <rect x="55" y="57" width="6" height="14" rx="1.5" className="fill-preview-building"/>
                <rect x="74" y="44" width="14" height="12" rx="1.5" className="fill-preview-building"/>
            </g>
        </svg>
    )
}

export function SatellitePreview(){
    return(
        <svg viewBox="0 0 80 80" aria-hidden="true" className="size-full">
                <rect x="0" y="0" width="80" height="80" rx="0" className="fill-preview-asphalt"/>
            <g transform="rotate(-14 40 40)">
                <rect x="-20" y="-20" width="47" height="49" rx="4" className="fill-preview-grass"/>
                <rect x="41" y="-20" width="60" height="49" rx="4" className="fill-preview-meadow"/>
                <rect x="-20" y="38" width="47" height="60" rx="4" className="fill-preview-grass"/>
                <rect x="41" y="38" width="24" height="60" rx="4" className="fill-preview-grass"/>
                <rect x="70" y="38" width="40" height="60" rx="4" className="fill-preview-grass"/>
                <path d="M41 22C52 20 56 8 70 6S86 0 92-6" fill="none" className="stroke-preview-path" strokeWidth="2.6"/>
                <path d="M60 17c4-4 11-3 13 0s-1 7-6 7-10-4-7-7Z" className="fill-preview-pond"/>
                <rect x="5.6" y="5.8" width="18" height="9" rx="0.6" className="fill-preview-shade" fillOpacity=".3"/>
                <rect x="4" y="4" width="18" height="4.5" rx="0" className="fill-preview-tile-light"/>
                <rect x="4" y="8.5" width="18" height="4.5" rx="0" className="fill-preview-tile-dark"/>
                <rect x="5.6" y="18.8" width="8" height="8" rx="0.6" className="fill-preview-shade" fillOpacity=".3"/>
                <rect x="4" y="17" width="4.0" height="8" rx="0" className="fill-preview-slate-light"/>
                <rect x="8.0" y="17" width="4.0" height="8" rx="0" className="fill-preview-slate-dark"/>
                <rect x="16.6" y="18.8" width="7" height="8" rx="0.6" className="fill-preview-shade" fillOpacity=".3"/>
                <rect x="15" y="17" width="3.5" height="8" rx="0" className="fill-preview-tile-light"/>
                <rect x="18.5" y="17" width="3.5" height="8" rx="0" className="fill-preview-tile-dark"/>
                <rect x="-2.4" y="44.8" width="26" height="8" rx="0.6" className="fill-preview-shade" fillOpacity=".3"/>
                <rect x="-4" y="43" width="26" height="4.0" rx="0" className="fill-preview-slate-light"/>
                <rect x="-4" y="47.0" width="26" height="4.0" rx="0" className="fill-preview-slate-dark"/>
                <rect x="4.6" y="56.8" width="8" height="16" rx="0.6" className="fill-preview-shade" fillOpacity=".3"/>
                <rect x="3" y="55" width="4.0" height="16" rx="0" className="fill-preview-tile-light"/>
                <rect x="7.0" y="55" width="4.0" height="16" rx="0" className="fill-preview-tile-dark"/>
                <rect x="15.6" y="56.8" width="8" height="9" rx="0.6" className="fill-preview-shade" fillOpacity=".3"/>
                <rect x="14" y="55" width="8" height="4.5" rx="0" className="fill-preview-slate-light"/>
                <rect x="14" y="59.5" width="8" height="4.5" rx="0" className="fill-preview-slate-dark"/>
                <rect x="46.6" y="44.8" width="16" height="10" rx="0.6" className="fill-preview-shade" fillOpacity=".3"/>
                <rect x="45" y="43" width="16" height="5.0" rx="0" className="fill-preview-tile-light"/>
                <rect x="45" y="48.0" width="16" height="5.0" rx="0" className="fill-preview-tile-dark"/>
                <rect x="46.6" y="58.8" width="7" height="9" rx="0.6" className="fill-preview-shade" fillOpacity=".3"/>
                <rect x="45" y="57" width="3.5" height="9" rx="0" className="fill-preview-slate-light"/>
                <rect x="48.5" y="57" width="3.5" height="9" rx="0" className="fill-preview-slate-dark"/>
                <rect x="56.6" y="58.8" width="6" height="14" rx="0.6" className="fill-preview-shade" fillOpacity=".3"/>
                <rect x="55" y="57" width="3.0" height="14" rx="0" className="fill-preview-tile-light"/>
                <rect x="58.0" y="57" width="3.0" height="14" rx="0" className="fill-preview-tile-dark"/>
                <rect x="75.6" y="45.8" width="14" height="12" rx="0.6" className="fill-preview-shade" fillOpacity=".3"/>
                <rect x="74" y="44" width="14" height="6.0" rx="0" className="fill-preview-slate-light"/>
                <rect x="74" y="50.0" width="14" height="6.0" rx="0" className="fill-preview-slate-dark"/>
                <circle cx="48.3" cy="73.5" r="3.4" className="fill-preview-shade" fillOpacity=".28"/>
                <circle cx="47" cy="72" r="3.4" className="fill-preview-tree"/>
                <circle cx="46.15" cy="71.05" r="2.04" className="fill-preview-tree-light"/>
                <circle cx="63.8" cy="56.5" r="2.4" className="fill-preview-shade" fillOpacity=".28"/>
                <circle cx="62.5" cy="55" r="2.4" className="fill-preview-tree"/>
                <circle cx="61.90" cy="54.33" r="1.44" className="fill-preview-tree-light"/>
                <circle cx="49.3" cy="4.5" r="4.6" className="fill-preview-shade" fillOpacity=".28"/>
                <circle cx="48" cy="3" r="4.6" className="fill-preview-tree"/>
                <circle cx="46.85" cy="1.71" r="2.76" className="fill-preview-tree-light"/>
                <circle cx="55.3" cy="0.5" r="3.6" className="fill-preview-shade" fillOpacity=".28"/>
                <circle cx="54" cy="-1" r="3.6" className="fill-preview-tree"/>
                <circle cx="53.10" cy="-2.01" r="2.16" className="fill-preview-tree-light"/>
                <circle cx="48.3" cy="14.5" r="3.4" className="fill-preview-shade" fillOpacity=".28"/>
                <circle cx="47" cy="13" r="3.4" className="fill-preview-tree"/>
                <circle cx="46.15" cy="12.05" r="2.04" className="fill-preview-tree-light"/>
                <circle cx="66.3" cy="0.5" r="3.5" className="fill-preview-shade" fillOpacity=".28"/>
                <circle cx="65" cy="-1" r="3.5" className="fill-preview-tree"/>
                <circle cx="64.12" cy="-1.98" r="2.10" className="fill-preview-tree-light"/>
                <circle cx="79.3" cy="14.5" r="4.4" className="fill-preview-shade" fillOpacity=".28"/>
                <circle cx="78" cy="13" r="4.4" className="fill-preview-tree"/>
                <circle cx="76.90" cy="11.77" r="2.64" className="fill-preview-tree-light"/>
                <circle cx="25.3" cy="16.0" r="2.6" className="fill-preview-shade" fillOpacity=".28"/>
                <circle cx="24" cy="14.5" r="2.6" className="fill-preview-tree"/>
                <circle cx="23.35" cy="13.77" r="1.56" className="fill-preview-tree-light"/>
                <circle cx="1.3" cy="28.5" r="3" className="fill-preview-shade" fillOpacity=".28"/>
                <circle cx="0" cy="27" r="3" className="fill-preview-tree"/>
                <circle cx="-0.75" cy="26.16" r="1.80" className="fill-preview-tree-light"/>
                <circle cx="25.3" cy="54.5" r="2.6" className="fill-preview-shade" fillOpacity=".28"/>
                <circle cx="24" cy="53" r="2.6" className="fill-preview-tree"/>
                <circle cx="23.35" cy="52.27" r="1.56" className="fill-preview-tree-light"/>
                <circle cx="74.8" cy="60.5" r="3" className="fill-preview-shade" fillOpacity=".28"/>
                <circle cx="73.5" cy="59" r="3" className="fill-preview-tree"/>
                <circle cx="72.75" cy="58.16" r="1.80" className="fill-preview-tree-light"/>
                <circle cx="0.30000000000000004" cy="55.5" r="3.4" className="fill-preview-shade" fillOpacity=".28"/>
                <circle cx="-1" cy="54" r="3.4" className="fill-preview-tree"/>
                <circle cx="-1.85" cy="53.05" r="2.04" className="fill-preview-tree-light"/>
            </g>
        </svg>
    )
}

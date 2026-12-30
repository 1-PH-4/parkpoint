import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronLeftRegular, DismissRegular } from "@fluentui/react-icons";

import { strings } from "../../lib/strings";
import SearchResults from "./SearchResults";
import { useAddressSearch } from "./useMapData";

const iconButton="press flex size-touch shrink-0 items-center justify-center rounded-full text-ink-muted active:bg-search-active focus-visible:outline-2 focus-visible:outline-ink";

// The fade in and out (design.md, Motion). The classes below say the same: 200, or two halves of 100.
const FADE_MS=200
const fade="motion-safe:transition-opacity starting:opacity-0 "

// Stays mounted after `open` turns false, until it has faded out.
export default function SearchScreen({open,...props}){
    const [mounted,setMounted]=useState(open)
    if(open&&!mounted) setMounted(true)
    useEffect(()=>{
        if(open) return
        const timer=setTimeout(()=>setMounted(false),FADE_MS)
        // Opened again before the end: the screen stays and fades back in from where it is.
        return()=>clearTimeout(timer)
    },[open])
    return mounted&&<SearchPanel open={open} {...props}/>
}

function SearchPanel({open,online,recent,onClearRecent,onSelect,onClose}){
    const [query,setQuery]=useState("")
    const inputRef=useRef(null)
    const search=useAddressSearch(query,null,online)
    // A chosen address moves to the top of the history: the list that is fading out must not reorder.
    const [shownRecent,setShownRecent]=useState(recent)
    if(open&&shownRecent!==recent) setShownRecent(recent)

    // A layout effect runs inside the tap that opened the screen, so the phone opens its keyboard.
    useLayoutEffect(()=>{
        if(open) inputRef.current.focus()
        // `inert` should drop the focus by itself; this makes sure the phone keyboard closes at once.
        else inputRef.current.blur()
    },[open])

    // The whole screen (backdrop and results) takes 200ms. In the pill the two halves follow each other, so the text of the
    // map pill and of this one are never both readable: first the grey fill covers the old one, then the new one appears.
    const whole=fade+(open?"motion-safe:duration-200 ease-out":"opacity-0 motion-safe:duration-200 ease-out-reverse")
    const pillFill=fade+(open?"motion-safe:duration-100 ease-out":"opacity-0 motion-safe:delay-100 motion-safe:duration-100 ease-out-reverse")
    const pillContent=fade+(open?"motion-safe:delay-100 motion-safe:duration-100 ease-out":"opacity-0 motion-safe:duration-100 ease-out-reverse")

    const fill=(text)=>{
        setQuery(text)
        inputRef.current.focus()
    }

    const handleKeyDown=(event)=>{
        if(event.key==="Escape") onClose()
    }

    return(
        // While it fades out, taps and focus go through to the screen under it.
        <section inert={!open} aria-label={strings.map.searchLabel} onKeyDown={handleKeyDown} className={"absolute inset-0 z-20 flex flex-col pb-keyboard "+(open?"":"pointer-events-none")}>
            <div aria-hidden="true" className={"absolute inset-0 bg-surface "+whole}/>
            {/* Same left/right/top offset and height as the pill on the map (SpotMap + MapHeader), so it does not move. */}
            <div className="relative shrink-0 px-3 pt-map-top pb-4">
                {/* Flat pill (design.md, Hľadanie adresy): no edge and no shadow; the orange caret shows the focus.
                    pl-2.25 and the input's pl-px put the arrow and the text where the magnifier and the text of the map pill are. */}
                <div className="relative flex h-12.5 items-center pr-1.5 pl-2.25">
                    <div aria-hidden="true" className={"absolute inset-0 rounded-full bg-surface-search "+pillFill}/>
                    <div className={"relative flex h-full min-w-0 flex-1 items-center "+pillContent}>
                    <button type="button" onClick={onClose} aria-label={strings.search.back} className={iconButton}>
                        <ChevronLeftRegular fontSize={20} aria-hidden="true"/>
                    </button>
                    <input
                        ref={inputRef}
                        type="text"
                        inputMode="search"
                        enterKeyHint="search"
                        autoComplete="off"
                        spellCheck={false}
                        aria-label={strings.map.searchLabel}
                        placeholder={strings.map.searchPlaceholder}
                        value={query}
                        onChange={(event)=>setQuery(event.target.value)}
                        onKeyDown={(event)=>event.key==="Enter"&&search.results.length>0&&onSelect(search.results[0])}
                        className="h-full min-w-0 flex-1 bg-transparent pr-0 pl-px text-search text-ink-search outline-none placeholder:text-ink-search-hint"
                    />
                    {query&&(
                        <button type="button" onClick={()=>fill("")} aria-label={strings.map.clearSearch} className={iconButton}>
                            <DismissRegular fontSize={20} aria-hidden="true"/>
                        </button>
                    )}
                    </div>
                </div>
            </div>
            <div className={"relative min-h-0 flex-1 overflow-y-auto pb-4 "+whole}>
                <SearchResults
                    query={query}
                    online={online}
                    search={search}
                    recent={shownRecent}
                    onClearRecent={onClearRecent}
                    onSelect={onSelect}
                    onFill={(place)=>fill(place.name)}
                />
            </div>
        </section>
    )
}

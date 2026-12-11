import { useRef, useState } from "react";
import { ChevronLeftRegular, DismissRegular } from "@fluentui/react-icons";

import { strings } from "../../lib/strings";
import SearchResults from "./SearchResults";
import { useAddressSearch } from "./useMapData";

const iconButton="flex size-touch shrink-0 items-center justify-center rounded-full text-ink-muted active:bg-surface focus-visible:outline-2 focus-visible:outline-ink";

export default function SearchScreen({online,recent,onClearRecent,onSelect,onClose}){
    const [query,setQuery]=useState("")
    const inputRef=useRef(null)
    const search=useAddressSearch(query,null,online)

    const fill=(text)=>{
        setQuery(text)
        inputRef.current.focus()
    }

    const handleKeyDown=(event)=>{
        if(event.key==="Escape") onClose()
    }

    return(
        <section aria-label={strings.map.searchLabel} onKeyDown={handleKeyDown} className="absolute inset-0 z-20 flex flex-col bg-surface motion-safe:animate-fade-up">
            {/* Same position and size as the floating pill on the map (12px sides, 16px below the safe area, 50px high), so the pill seems to open in place. */}
            <div className="shrink-0 px-3 pt-map-top pb-4">
                {/* Flat pill (design.md, Hľadanie adresy): no edge and no shadow; the orange caret shows the focus. */}
                <div className="flex h-12.5 items-center rounded-full bg-surface-search px-1">
                    <button type="button" onClick={onClose} aria-label={strings.search.back} className={iconButton}>
                        <ChevronLeftRegular fontSize={20} aria-hidden="true"/>
                    </button>
                    <input
                        ref={inputRef}
                        autoFocus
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
                        className="h-full min-w-0 flex-1 bg-transparent px-0 text-body text-ink outline-none placeholder:text-ink-muted"
                    />
                    {query&&(
                        <button type="button" onClick={()=>fill("")} aria-label={strings.map.clearSearch} className={iconButton}>
                            <DismissRegular fontSize={20} aria-hidden="true"/>
                        </button>
                    )}
                </div>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto pb-4">
                <SearchResults
                    query={query}
                    online={online}
                    search={search}
                    recent={recent}
                    onClearRecent={onClearRecent}
                    onSelect={onSelect}
                    onFill={(place)=>fill(place.name)}
                />
            </div>
        </section>
    )
}

import { useRef, useState } from "react";
import { CaretLeft, X } from "@phosphor-icons/react";

import { strings } from "../../lib/strings";
import { MapTitleRow } from "./MapHeader";
import SearchResults from "./SearchResults";
import { useAddressSearch } from "./useMapData";

const iconButton="flex h-touch w-touch shrink-0 items-center justify-center rounded-full active:bg-surface-muted focus-visible:outline-2 focus-visible:outline-ink";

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
        <section aria-label={strings.map.searchLabel} onKeyDown={handleKeyDown} className="absolute inset-0 z-20 flex flex-col bg-surface">
            <div className="shrink-0 px-gutter pt-3 pb-4">
                <MapTitleRow/>
                <div className="mt-3 flex h-12 items-center rounded-full border border-border-control bg-surface p-px shadow-card focus-within:border-2 focus-within:border-border-selected focus-within:p-0">
                    <button type="button" onClick={onClose} aria-label={strings.search.back} className={iconButton}>
                        <CaretLeft size={20} weight="bold" aria-hidden="true"/>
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
                        className="h-full min-w-0 flex-1 bg-transparent px-1 text-body text-ink outline-none placeholder:text-ink-muted"
                    />
                    {query&&(
                        <button type="button" onClick={()=>fill("")} aria-label={strings.map.clearSearch} className={iconButton}>
                            <X size={20} weight="bold" aria-hidden="true"/>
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

import { useRef, useState } from "react";

import { strings } from "../../lib/strings";
import ErrorBlock from "./ErrorBlock";
import FilterSheet from "./FilterSheet";
import MapCanvas from "./MapCanvas";
import MapControls from "./MapControls";
import MapHeader from "./MapHeader";
import MapMessage from "./MapMessage";
import SearchScreen from "./SearchScreen";
import useFilters from "./useFilters";
import useGeolocation from "./useGeolocation";
import { useOnline, useSpots } from "./useMapData";
import useRecentSearches from "./useRecentSearches";

const locationMessages={
    denied:strings.map.locationDenied,
    unavailable:strings.map.locationUnavailable,
}

export default function SpotMap(){
    const online=useOnline()
    const spots=useSpots(online)
    const location=useGeolocation()
    const filters=useFilters()
    const {recent,addRecent,clearRecent}=useRecentSearches()

    const [searchOpen,setSearchOpen]=useState(false)
    const [filtersOpen,setFiltersOpen]=useState(false)
    // `key` changes on every request, so MapCanvas can re-fly to the same coordinates.
    const [focus,setFocus]=useState({position:null,key:0})
    const searchRef=useRef(null)

    const flyTo=(position)=>setFocus((current)=>({position,key:current.key+1}))
    const locate=()=>location.locate(flyTo)

    const closeSearch=()=>{
        setSearchOpen(false)
        // Wait until the map screen is no longer inert, then give focus back.
        requestAnimationFrame(()=>searchRef.current?.focus())
    }

    const selectPlace=(place)=>{
        addRecent(place)
        flyTo(place.position)
        closeSearch()
    }

    const openFilters=()=>{
        filters.open()
        setFiltersOpen(true)
    }

    return(
        <section aria-label={strings.nav.map} className="relative flex h-full flex-col overflow-hidden bg-surface">
            {/* The map stays mounted under the search screen; inert keeps keyboard focus out of it. */}
            <div inert={searchOpen} className="flex min-h-0 flex-1 flex-col">
                <MapHeader searchRef={searchRef} onOpenSearch={()=>setSearchOpen(true)} onOpenFilters={openFilters}/>
                {!online&&(
                    <div className="px-gutter pb-3">
                        <MapMessage status="offline">{strings.map.offline}</MapMessage>
                    </div>
                )}

                <div className="relative min-h-0 flex-1 bg-surface-muted">
                    <MapCanvas
                        spots={spots.spots}
                        online={online}
                        userPosition={location.position}
                        focusPosition={focus.position}
                        focusKey={focus.key}
                    />
                    <MapControls onLocate={locate} locating={location.status==="locating"}/>
                    <div className="absolute inset-x-gutter top-17 z-10 flex flex-col gap-2">
                        {spots.status==="empty"&&<MapMessage status="empty">{strings.map.empty}</MapMessage>}
                        {locationMessages[location.status]&&(
                            <MapMessage status="error" onRetry={locate}>{locationMessages[location.status]}</MapMessage>
                        )}
                    </div>
                    {spots.status==="error"&&(
                        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-gutter">
                            <ErrorBlock text={strings.map.error} onRetry={spots.retry}/>
                        </div>
                    )}
                </div>
            </div>

            {searchOpen&&(
                <SearchScreen online={online} recent={recent} onClearRecent={clearRecent} onSelect={selectPlace} onClose={closeSearch}/>
            )}
            {filtersOpen&&<FilterSheet filters={filters} onClose={()=>setFiltersOpen(false)}/>}
        </section>
    )
}

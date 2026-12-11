import { useMemo, useRef, useState } from "react";

import { distanceMeters } from "../../lib/distance";
import { strings } from "../../lib/strings";
import ErrorBlock from "./ErrorBlock";
import FilterSheet from "./FilterSheet";
import MapCanvas from "./MapCanvas";
import MapControls, { PredictionPill } from "./MapControls";
import MapHeader from "./MapHeader";
import MapMessage from "./MapMessage";
import RecommendedSpots from "./RecommendedSpots";
import SearchScreen from "./SearchScreen";
import SpotSheet from "./SpotSheet";
import useCurrentPosition from "./useCurrentPosition";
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

    // One effective user position for the whole screen: a click on the locate button wins over auto-detection.
    const detected=useCurrentPosition(!location.position)
    const userPosition=location.position??detected.position
    const positionStatus=userPosition?"ready":(location.status==="denied"||location.status==="unavailable")?location.status:detected.status

    // The 9 nearest spots, ordered by straight-line distance.
    const nearest=useMemo(()=>{
        if(!userPosition) return []
        return spots.spots
            .map((spot)=>({spot,distance:distanceMeters(userPosition,spot.position)}))
            .sort((a,b)=>a.distance-b.distance)
            .slice(0,9)
    },[spots.spots,userPosition])

    const [searchOpen,setSearchOpen]=useState(false)
    const [filtersOpen,setFiltersOpen]=useState(false)
    const [selectedSpotId,setSelectedSpotId]=useState(null)
    // `key` changes on every request, so MapCanvas can re-fly to the same coordinates.
    const [focus,setFocus]=useState({position:null,key:0})
    // The address the user picked in the search; null shows the default prompt in the pill.
    const [place,setPlace]=useState(null)
    const searchRef=useRef(null)

    const flyTo=(position)=>setFocus((current)=>({position,key:current.key+1}))
    const locate=()=>location.locate(flyTo)

    const closeSearch=()=>{
        setSearchOpen(false)
        // Wait until the map screen is no longer inert, then give focus back.
        requestAnimationFrame(()=>searchRef.current?.focus())
    }

    const selectPlace=(picked)=>{
        addRecent(picked)
        setPlace(picked)
        flyTo(picked.position)
        closeSearch()
    }

    const selectedSpot=spots.spots.find((spot)=>spot.id===selectedSpotId)

    const openFilters=()=>{
        setSelectedSpotId(null)
        filters.open()
        setFiltersOpen(true)
    }

    return(
        <section aria-label={strings.nav.map} className="relative flex h-full flex-col overflow-hidden bg-surface">
            {/* The map stays mounted under the search screen; inert keeps keyboard focus out of it. */}
            <div inert={searchOpen} className="relative min-h-0 flex-1 bg-surface-muted">
                <MapCanvas
                    spots={spots.spots}
                    online={online}
                    userPosition={userPosition}
                    focusPosition={focus.position}
                    focusKey={focus.key}
                    onSpotClick={setSelectedSpotId}
                />
                {/* No header: the map fills the screen and the search row floats over it, below the status bar (safe area). */}
                <div className="pointer-events-none absolute inset-x-3 top-map-top z-10 flex flex-col items-start gap-3">
                    <MapHeader placeName={place?.name} onClearPlace={()=>setPlace(null)} searchRef={searchRef} onOpenSearch={()=>setSearchOpen(true)} onOpenFilters={openFilters}/>
                    <PredictionPill/>
                    <div className="pointer-events-auto flex w-full flex-col gap-2">
                        {!online&&<MapMessage status="offline">{strings.map.offline}</MapMessage>}
                        {spots.status==="empty"&&<MapMessage status="empty">{strings.map.empty}</MapMessage>}
                        {locationMessages[location.status]&&(
                            <MapMessage status="error" onRetry={locate}>{locationMessages[location.status]}</MapMessage>
                        )}
                    </div>
                </div>
                <MapControls onLocate={locate} locating={location.status==="locating"}>
                    {!filtersOpen&&selectedSpotId===null&&spots.status==="ready"&&(
                        <RecommendedSpots status={positionStatus} items={nearest} onSelect={setSelectedSpotId}/>
                    )}
                </MapControls>
                {spots.status==="error"&&(
                    <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-gutter">
                        <ErrorBlock text={strings.map.error} onRetry={spots.retry}/>
                    </div>
                )}
            </div>

            {searchOpen&&(
                <SearchScreen online={online} recent={recent} onClearRecent={clearRecent} onSelect={selectPlace} onClose={closeSearch}/>
            )}
            {filtersOpen&&<FilterSheet filters={filters} onClose={()=>setFiltersOpen(false)}/>}
            {selectedSpot&&(
                <SpotSheet
                    spot={selectedSpot}
                    distance={userPosition?distanceMeters(userPosition,selectedSpot.position):null}
                    onClose={()=>setSelectedSpotId(null)}
                />
            )}
        </section>
    )
}

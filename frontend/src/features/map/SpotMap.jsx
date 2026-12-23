import { useMemo, useRef, useState } from "react";

import { APP_NOW } from "../../api/clock";
import { distanceMeters } from "../../lib/distance";
import { strings } from "../../lib/strings";
import FilterSheet from "./FilterSheet";
import { filterSpots } from "./filterSpots";
import MapCanvas from "./MapCanvas";
import MapControls, { PredictionPill } from "./MapControls";
import MapHeader from "./MapHeader";
import MapMessage from "./MapMessage";
import MapTypeSheet from "./MapTypeSheet";
import RecommendedError from "./RecommendedError";
import RecommendedSpots from "./RecommendedSpots";
import SearchScreen from "./SearchScreen";
import SpotPin from "./SpotPin";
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
    const [searchedPlace,setSearchedPlace]=useState(null)
    const spots=useSpots(online,searchedPlace?.position??null)
    const location=useGeolocation()
    const filters=useFilters()
    const {recent,addRecent,clearRecent}=useRecentSearches()

    // One effective user position for the whole screen: a click on the locate button wins over auto-detection.
    const detected=useCurrentPosition(!location.position)
    const userPosition=location.position??detected.position
    const positionStatus=userPosition?"ready":(location.status==="denied"||location.status==="unavailable")?location.status:detected.status
    const recommendationPosition=searchedPlace?.position??userPosition
    const recommendationStatus=searchedPlace?"ready":positionStatus

    // Nothing is filtered until the first "Použiť"; after that the applied filter controls the pins and the row.
    const visible=useMemo(()=>filterSpots(spots.spots,filters.applied),[spots.spots,filters.applied])
    const filterEmpty=spots.status==="ready"&&filters.applied!==null&&visible.length===0

    // A selected address takes priority for the ORDER (the spots nearest to it come first); otherwise the device position orders them.
    // The distance on every card and sheet is always from the user (null while the user position is unknown), never from the searched place.
    const nearest=useMemo(()=>{
        if(!recommendationPosition) return []
        return visible
            .map((spot)=>({spot,rank:distanceMeters(recommendationPosition,spot.position),distance:userPosition?distanceMeters(userPosition,spot.position):null}))
            .sort((a,b)=>a.rank-b.rank)
            .slice(0,9)
    },[visible,recommendationPosition,userPosition])

    const [searchOpen,setSearchOpen]=useState(false)
    const [filtersOpen,setFiltersOpen]=useState(false)
    const [selectedSpotId,setSelectedSpotId]=useState(null)
    // A sheet stays mounted while it slides out; "closing" tells the rest of the screen it is already gone.
    // The keys give every new open a fresh sheet, so a tap during a slide-out never reuses the closing one.
    const [filtersClosing,setFiltersClosing]=useState(false)
    const [spotClosing,setSpotClosing]=useState(false)
    const [filtersKey,setFiltersKey]=useState(0)
    const [spotKey,setSpotKey]=useState(0)
    // The choice does not change the map until a satellite source is chosen.
    const [mapType,setMapType]=useState("default")
    const [mapTypeOpen,setMapTypeOpen]=useState(false)
    const [mapTypeClosing,setMapTypeClosing]=useState(false)
    const [mapTypeKey,setMapTypeKey]=useState(0)
    // The row slides in only the first time it appears, not every time a sheet closes.
    const [rowIntro,setRowIntro]=useState(true)
    const sheetOpen=(filtersOpen&&!filtersClosing)||(selectedSpotId!==null&&!spotClosing)||(mapTypeOpen&&!mapTypeClosing)
    // `key` changes on every request, so MapCanvas can re-fly to the same coordinates.
    const [focus,setFocus]=useState({position:null,key:0})
    const searchRef=useRef(null)
    // The map instance and its status, reported by MapCanvas; the attribution needs both.
    const [mapState,setMapState]=useState({instance:null,status:"loading"})

    const flyTo=(position)=>setFocus((current)=>({position,key:current.key+1}))
    // The address picked in search is shown in the map pill; the locate button clears it (back to the placeholder).
    const locate=()=>{
        setSearchedPlace(null)
        if(userPosition) flyTo(userPosition)
        location.locate(flyTo)
    }

    const closeSearch=()=>{
        setSearchOpen(false)
        // Wait until the map screen is no longer inert, then give focus back.
        requestAnimationFrame(()=>searchRef.current?.focus())
    }

    const selectPlace=(place)=>{
        addRecent(place)
        setSearchedPlace(place)
        flyTo(place.position)
        closeSearch()
    }

    const selectedSpot=spots.spots.find((spot)=>spot.id===selectedSpotId)
    // The selected pin is drawn again above the scrim, with its tip on the spot. The map cannot be panned, so the place stays right.
    const selectedPoint=selectedSpot&&mapState.instance?mapState.instance.project(selectedSpot.position):null

    const selectSpot=(id)=>{
        setSpotClosing(false)
        setSpotKey((key)=>key+1)
        setSelectedSpotId(id)
    }

    const openMapType=()=>{
        setSelectedSpotId(null)
        setSpotClosing(false)
        setFiltersOpen(false)
        setFiltersClosing(false)
        setMapTypeClosing(false)
        setMapTypeKey((key)=>key+1)
        setMapTypeOpen(true)
    }

    const openFilters=()=>{
        setMapTypeOpen(false)
        setMapTypeClosing(false)
        setSelectedSpotId(null)
        setSpotClosing(false)
        filters.open()
        setFiltersClosing(false)
        setFiltersKey((key)=>key+1)
        setFiltersOpen(true)
    }

    return(
        <section aria-label={strings.nav.map} className="relative flex h-full flex-col overflow-hidden bg-surface">
            {/* The map stays mounted under the search screen; inert keeps keyboard focus out of it. */}
            <div inert={searchOpen} className="relative min-h-0 flex-1 bg-surface-muted">
                <MapCanvas
                    spots={visible}
                    online={online}
                    userPosition={userPosition}
                    focusPosition={focus.position}
                    focusKey={focus.key}
                    onSpotClick={selectSpot}
                    onMapState={setMapState}
                />
                {/* No header: the map fills the screen and the search row floats over it, below the status bar (safe area). */}
                <div className="pointer-events-none absolute inset-x-3 top-map-top z-10 flex flex-col items-start gap-3">
                    <MapHeader placeName={searchedPlace?.name??null} searchRef={searchRef} onOpenSearch={()=>setSearchOpen(true)} onOpenFilters={openFilters}/>
                    <PredictionPill/>
                    <div className="pointer-events-auto flex w-full flex-col gap-2">
                        {!online&&<MapMessage status="offline">{strings.map.offline}</MapMessage>}
                        {spots.status==="empty"&&<MapMessage status="empty">{strings.map.empty}</MapMessage>}
                        {filterEmpty&&<MapMessage status="empty">{strings.map.filterEmpty}</MapMessage>}
                        {!searchedPlace&&locationMessages[location.status]&&(
                            <MapMessage status="error" onRetry={locate}>{locationMessages[location.status]}</MapMessage>
                        )}
                    </div>
                </div>
                <MapControls onLocate={locate} locating={location.status==="locating"} onMapType={openMapType} map={mapState.instance} ready={mapState.status==="ready"}>
                    {!sheetOpen&&spots.status==="error"&&<RecommendedError onRetry={spots.retry}/>}
                    {/* Stays mounted while a sheet is open (only hidden), so the row keeps the card it was on: its position lives in the component's state, and unmounting would reset it to the first card. invisible also removes it from taps and the accessibility tree. */}
                    {!filterEmpty&&(spots.status==="ready"||spots.status==="loading")&&(
                        <div className={sheetOpen?"invisible":""}>
                            <RecommendedSpots
                                status={spots.status==="loading"?"loading":recommendationStatus}
                                items={nearest}
                                date={filters.applied?.date??APP_NOW.slice(0,10)}
                                onSelect={selectSpot}
                                animate={rowIntro}
                                onIntroEnd={()=>setRowIntro(false)}
                            />
                        </div>
                    )}
                </MapControls>
            </div>

            {searchOpen&&(
                <SearchScreen online={online} recent={recent} onClearRecent={clearRecent} onSelect={selectPlace} onClose={closeSearch}/>
            )}
            {filtersOpen&&(
                <FilterSheet
                    key={filtersKey}
                    filters={filters}
                    onClosing={()=>setFiltersClosing(true)}
                    onClose={()=>{setFiltersOpen(false);setFiltersClosing(false)}}
                />
            )}
            {mapTypeOpen&&(
                <MapTypeSheet
                    key={mapTypeKey}
                    value={mapType}
                    onChange={setMapType}
                    onClosing={()=>setMapTypeClosing(true)}
                    onClose={()=>{setMapTypeOpen(false);setMapTypeClosing(false)}}
                />
            )}
            {selectedSpot&&(
                <SpotSheet
                    key={spotKey}
                    spot={selectedSpot}
                    pin={selectedPoint&&(
                        <div className="absolute" style={{left:selectedPoint.x-20,top:selectedPoint.y-48}}><SpotPin/></div>
                    )}
                    distance={userPosition?distanceMeters(userPosition,selectedSpot.position):null}
                    onClosing={()=>setSpotClosing(true)}
                    onClose={()=>{setSelectedSpotId(null);setSpotClosing(false)}}
                />
            )}
        </section>
    )
}
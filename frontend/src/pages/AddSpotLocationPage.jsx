import { DismissRegular, LocationRegular, SearchRegular } from "@fluentui/react-icons";
import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";

import { lookupAddress, reverseGeocode } from "../api/geocode";
import { updateSpotDraft } from "../api/ownerSpotDraft";
import Button from "../components/Button";
import { WizardSegments } from "../features/owner/WizardHeader";
import MapCanvas from "../features/map/MapCanvas";
import MapControls from "../features/map/MapControls";
import MapMessage from "../features/map/MapMessage";
import SearchScreen from "../features/map/SearchScreen";
import SpotPin from "../features/map/SpotPin";
import useGeolocation from "../features/map/useGeolocation";
import { useOnline } from "../features/map/useMapData";
import useRecentSearches from "../features/map/useRecentSearches";
import { formatArea } from "../features/spots/spotFormat";
import useSpotDraft from "../hooks/useSpotDraft";
import { MAP_CENTER } from "../lib/mapDefaults";
import { strings } from "../lib/strings";

const t=strings.owner.wizard.location

// Pridať miesto 1 of 5, Poloha (6a). The map fills the screen, the pin stays fixed in the middle and the owner moves the map under it:
// the exact position is whatever the centre of the map is when "Potvrdiť polohu" is pressed. The address and the district come from a
// reverse geocoding of that centre (api/geocode.js, Mapy.com, the mock street table when it fails), the address pill and the card show them.
// The map first jumps to the owner's real position (when the device allows it). The pill opens the address search (the same screen as on the
// customer map); a picked place makes the map jump there and its name is the address until the owner moves the pin away from it.
export default function AddSpotLocationPage(){
    const {go,close}=useOutletContext()
    const online=useOnline()
    const draft=useSpotDraft()
    const location=useGeolocation()
    const start=draft.latitude===null?null:[draft.longitude,draft.latitude]
    const [centre,setCentre]=useState(start??MAP_CENTER)
    const [map,setMap]=useState({instance:null,status:"loading"})
    // `key` changes on every request, so the map flies again even to the same place (the same idea as SpotMap).
    const [focus,setFocus]=useState({position:start,key:start?1:0})
    const flyTo=(position)=>setFocus((current)=>({position,key:current.key+1}))
    const [searchOpen,setSearchOpen]=useState(false)
    const [picked,setPicked]=useState(null) // the place chosen in the search: {name,position}
    const {recent,addRecent,clearRecent}=useRecentSearches()

    // Start where the owner is. A draft that already has a position (back from a later step) keeps it instead.
    const locate=location.locate
    useEffect(()=>{
        if(!start) locate(flyTo)
        // eslint-disable-next-line react-hooks/exhaustive-deps -- only once, when the screen opens
    },[])

    useEffect(()=>{
        const instance=map.instance
        if(!instance) return
        const update=()=>{
            const middle=instance.getCenter()
            // Six decimals are about 10 cm. The same place keeps the same array, so a map that only settles does not look up the address again.
            const next=[Math.round(middle.lng*1e6)/1e6,Math.round(middle.lat*1e6)/1e6]
            setCentre((current)=>current[0]===next[0]&&current[1]===next[1]?current:next)
        }
        update()
        instance.on("moveend",update)
        return()=>instance.off("moveend",update)
    },[map.instance])

    // The address of the centre. `for` is the centre it was found for: until it matches the current centre the answer is still on its way,
    // and "Potvrdiť polohu" waits, so the draft never gets the address of a place the pin has already left.
    const [looked,setLooked]=useState(()=>({...lookupAddress(centre),for:null}))
    useEffect(()=>{
        const controller=new AbortController()
        reverseGeocode(centre,controller.signal)
            .then((found)=>setLooked({...found,for:centre}))
            .catch(()=>{}) // only an abort reaches here: a newer centre replaced this one
        return()=>controller.abort()
    },[centre])
    const loading=looked.for!==centre
    // Close to the searched place the address is what the owner typed and picked; moving away goes back to the lookup.
    const atPicked=picked&&Math.abs(centre[0]-picked.position[0])<0.0006&&Math.abs(centre[1]-picked.position[1])<0.0005
    const place={address:atPicked?picked.name:looked.address,district:looked.district,city:looked.city}
    const selectPlace=(found)=>{
        addRecent(found)
        setPicked(found)
        flyTo(found.position)
        setSearchOpen(false)
    }
    const confirm=()=>{
        updateSpotDraft({longitude:centre[0],latitude:centre[1],address:place.address,district:place.district,city:place.city})
        go("details")
    }

    const round="press pointer-events-auto flex size-12.5 flex-none items-center justify-center rounded-full border border-border bg-surface shadow-map focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"

    return(
        <div className="relative flex h-full flex-col bg-surface-muted motion-safe:animate-fade-up">
            <div className="relative min-h-0 flex-1">
                <MapCanvas spots={[]} focusPosition={focus.position} focusKey={focus.key} onMapState={setMap}/>
                {/* The pin is drawn over the map and never moves: its tip (the bottom centre) is the centre of the map. */}
                <div aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2 z-10">
                    <div className="absolute h-3.5 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full bg-map-pin-ground"/>
                    <div className="absolute -translate-x-1/2 -translate-y-full"><SpotPin width={56} height={67}/></div>
                </div>
                <div className="pointer-events-none absolute inset-x-3 top-map-top z-10 flex flex-col gap-3">
                    <div className="flex items-center gap-2.5">
                        <button type="button" onClick={close} aria-label={strings.owner.wizard.close} className={round}>
                            <DismissRegular fontSize={22} aria-hidden="true"/>
                        </button>
                        <button type="button" onClick={()=>setSearchOpen(true)} aria-label={strings.map.searchLabel} className="press pointer-events-auto flex h-12.5 min-w-0 flex-1 items-center gap-2 rounded-full border border-border bg-surface px-4 text-left text-heading leading-6 font-medium shadow-map focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
                            <SearchRegular fontSize={20} aria-hidden="true" className="flex-none stroke-current stroke-1"/>
                            {loading
                                ?<span aria-hidden="true" className="h-3.5 w-44 rounded-sm bg-skeleton motion-safe:animate-skeleton"/>
                                :<span aria-live="polite" className="truncate">{formatArea(place.address,place.city)}</span>}
                        </button>
                    </div>
                    {!online&&<div className="pointer-events-auto"><MapMessage status="offline">{strings.map.offline}</MapMessage></div>}
                    {online&&map.status==="error"&&<div className="pointer-events-auto"><MapMessage status="error" onRetry={map.retry}>{strings.map.basemapError}</MapMessage></div>}
                    {location.status==="denied"&&<div className="pointer-events-auto"><MapMessage status="error" onRetry={()=>location.locate(flyTo)}>{strings.map.locationDenied}</MapMessage></div>}
                    {location.status==="unavailable"&&<div className="pointer-events-auto"><MapMessage status="error" onRetry={()=>location.locate(flyTo)}>{strings.map.locationUnavailable}</MapMessage></div>}
                </div>
                {/* The card covers the last 20px of the map, so the controls sit above it. */}
                <div className="pointer-events-none absolute inset-x-0 top-0 bottom-5">
                    <MapControls onLocate={()=>location.locate(flyTo)} locating={location.status==="locating"} map={map.instance} ready={map.status==="ready"}/>
                </div>
            </div>
            <div className="relative z-20 -mt-5 flex flex-none flex-col gap-4.5 rounded-t-lg bg-surface px-4 pt-4 pb-sheet shadow-sheet">
                <div className="flex"><WizardSegments step={1}/></div>
                <div className="flex flex-col gap-1.5">
                    <h1 className="text-title-wizard">{t.title}</h1>
                    <p className="text-body text-ink-muted">{t.hint}</p>
                </div>
                <div aria-busy={loading} className="flex items-center gap-3 rounded-md bg-surface-muted px-3.5 py-3">
                    <LocationRegular fontSize={22} aria-hidden="true" className="flex-none"/>
                    {loading
                        ?(
                            // Bars with the same line heights as the two lines of text, so the row does not change size when the address arrives.
                            <span aria-hidden="true" className="flex min-w-0 flex-1 flex-col">
                                <span className="flex h-5.5 items-center"><span className="h-3.5 w-40 rounded-sm bg-skeleton motion-safe:animate-skeleton"/></span>
                                <span className="flex h-5 items-center"><span className="h-3 w-28 rounded-sm bg-skeleton motion-safe:animate-skeleton"/></span>
                            </span>
                        )
                        :(
                            <span className="flex min-w-0 flex-1 flex-col">
                                <span className="truncate text-subhead font-bold">{place.address}</span>
                                <span className="truncate text-body-sm text-ink-muted">{formatArea(place.district,place.city)}</span>
                            </span>
                        )}
                </div>
                <Button disabled={loading} onClick={confirm}>{t.confirm}</Button>
            </div>
            <SearchScreen open={searchOpen} online={online} recent={recent} onClearRecent={clearRecent} onSelect={selectPlace} onClose={()=>setSearchOpen(false)}/>
        </div>
    )
}

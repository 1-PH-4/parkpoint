import { SearchRegular } from "@fluentui/react-icons";
import { SlidersHorizontal } from "@phosphor-icons/react";
import { useEffect, useState } from "react";

import { getReservation } from "../../api/reservations";
import { strings } from "../../lib/strings";
import BookedCard from "./BookedCard";
import MapAttribution from "./MapAttribution";
import MapCanvas from "./MapCanvas";
import MapMessage from "./MapMessage";
import useCurrentPosition from "./useCurrentPosition";
import { useOnline } from "./useMapData";

// Mapa after payment (2e): the user dot, the one booked pin and the booking card. No other spots, no recommended row,
// no Predikcia pill, no locate button. The reservation (with the exact location) comes from getReservation only.
// The search pill is only a picture here: searching while a booking is shown is not part of this screen.
export default function BookedMap({reservationId}){
    const online=useOnline()
    const user=useCurrentPosition(true)
    const [mapState,setMapState]=useState({instance:null,status:"loading"})
    const [load,setLoad]=useState({status:"loading",reservation:null})
    const [attempt,setAttempt]=useState(0)

    useEffect(()=>{
        const controller=new AbortController()
        getReservation(reservationId,controller.signal)
            .then((reservation)=>setLoad({status:"ready",reservation}))
            .catch((error)=>{
                if(error.name!=="AbortError") setLoad({status:"error",reservation:null})
            })
        return()=>controller.abort()
    },[reservationId,attempt])

    const retry=()=>{
        setLoad({status:"loading",reservation:null})
        setAttempt((value)=>value+1)
    }
    const {status,reservation}=load

    return(
        <section aria-label={strings.nav.map} className="relative flex h-full flex-col overflow-hidden bg-surface">
            <div className="relative min-h-0 flex-1 bg-surface-muted">
                <MapCanvas
                    mode="booked"
                    bookedSpot={reservation?{position:reservation.position}:null}
                    userPosition={user.position}
                    online={online}
                    onMapState={setMapState}
                />
                <div className="pointer-events-none absolute inset-x-3 top-map-top z-10 flex flex-col gap-3">
                    <div aria-hidden="true" className="flex h-12.5 w-full items-center gap-2.5 rounded-full border border-border bg-surface pr-1 pl-4 shadow-map">
                        <SearchRegular fontSize={20} className="shrink-0 stroke-current stroke-1 text-ink-muted"/>
                        <span className="flex-1 truncate text-body text-ink-muted">{strings.map.searchPlaceholder}</span>
                        <span className="flex h-full w-12 items-center justify-center"><SlidersHorizontal size={24} weight="bold" className="text-ink"/></span>
                    </div>
                    {!online&&<div className="pointer-events-auto"><MapMessage status="offline">{strings.map.offline}</MapMessage></div>}
                </div>
                <div className="pointer-events-none absolute inset-x-0 bottom-3 z-10 flex flex-col gap-2">
                    <div className="flex items-center pl-1"><MapAttribution map={mapState.instance} ready={mapState.status==="ready"}/></div>
                    {status==="ready"&&<BookedCard reservation={reservation}/>}
                    {status==="loading"&&<div aria-busy="true" className="mx-3 h-36 rounded-lg bg-surface motion-safe:animate-skeleton"/>}
                    {status==="error"&&<div className="pointer-events-auto mx-3"><MapMessage status="error" onRetry={retry}>{strings.booked.notFound}</MapMessage></div>}
                </div>
            </div>
        </section>
    )
}

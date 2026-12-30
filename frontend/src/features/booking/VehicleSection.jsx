import { VehicleCarProfileRegular, ErrorCircleRegular } from "@fluentui/react-icons";

import Button from "../../components/Button";
import { strings } from "../../lib/strings";
import VehicleStack from "./VehicleStack";

const t=strings.booking

// The Vozidlo part of the form with its four states: loading, error, empty and the stack itself.
export default function VehicleSection({vehicles}){
    const {status,vehicles:list,selected,choose,retry}=vehicles

    if(status==="loading"){
        return(
            <section aria-busy="true" className="flex flex-col gap-3">
                <h2 className="text-heading">{t.vehicle}</h2>
                <div className="h-21 rounded-md bg-skeleton motion-safe:animate-skeleton"/>
            </section>
        )
    }
    if(status==="error"){
        return(
            <section className="flex flex-col gap-3">
                <h2 className="text-heading">{t.vehicle}</h2>
                <div role="alert" className="flex flex-col items-center gap-2 py-4 text-center">
                    <ErrorCircleRegular fontSize={32} aria-hidden="true"/>
                    <p className="text-body-sm">{t.vehicleError}</p>
                    <Button variant="text" onClick={retry}>{strings.common.retry}</Button>
                </div>
            </section>
        )
    }
    if(status==="empty"){
        return(
            <section className="flex flex-col gap-3">
                <h2 className="text-heading">{t.vehicle}</h2>
                <div className="flex flex-col items-center gap-2 py-4 text-center">
                    <span className="flex size-18 items-center justify-center rounded-full bg-surface-sunken text-ink-muted">
                        <VehicleCarProfileRegular fontSize={32} aria-hidden="true"/>
                    </span>
                    <p className="max-w-65 text-heading">{t.noVehicle}</p>
                    <p className="text-body-sm text-ink-muted">{t.noVehicleHint}</p>
                </div>
            </section>
        )
    }
    return <VehicleStack vehicles={list} selected={selected} onChoose={choose}/>
}

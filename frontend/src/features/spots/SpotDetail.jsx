import { DialpadRegular, HomeRegular, RulerRegular } from "@fluentui/react-icons";

import CarFrontIcon from "../../components/CarFrontIcon";
import { strings } from "../../lib/strings";
import AvailabilityDays from "./AvailabilityDays";
import { formatCapacity, formatHeight } from "./spotFormat";

const t=strings.spotDetail

function Tile({icon,text}){
    return(
        <li className="flex min-h-15 items-center gap-3 rounded-md bg-surface-muted px-3.5">
            {icon}
            <span className="min-w-0 text-button-sm">{text}</span>
        </li>
    )
}

const iconProps={fontSize:22,"aria-hidden":true,className:"shrink-0 stroke-icon-fine"}

// What the spot detail (mockup 1d) adds to the spot card: facts, free days and the owner. No street address and no entry code:
// they are secret until payment.
export default function SpotDetail({spot}){
    const height=spot.max_vehicle_height_cm
    return(
        <>
            <ul className="grid grid-cols-2 gap-2 px-4 pt-4">
                <Tile icon={<HomeRegular {...iconProps}/>} text={t.types[spot.spot_type]}/>
                <Tile icon={<DialpadRegular {...iconProps}/>} text={t.entryMethods[spot.entry_method]}/>
                <Tile icon={<RulerRegular {...iconProps}/>} text={height===null?t.noHeightTile:t.heightTile.replace("{height}",formatHeight(height))}/>
                <Tile icon={<CarFrontIcon fontSize={22}/>} text={formatCapacity(spot.capacity)}/>
            </ul>
            <section className="flex flex-col gap-3.5 px-5 pt-5">
                <AvailabilityDays spot={spot}/>
                <p className="flex items-center justify-between gap-3 border-t border-border pt-2.5 text-body-sm">
                    <span className="text-ink-secondary">{t.owner}</span>
                    <span className="font-semibold">{t.provider[spot.provider_type]}</span>
                </p>
            </section>
        </>
    )
}

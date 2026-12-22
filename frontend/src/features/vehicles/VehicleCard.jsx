import { CheckmarkCircleRegular, EditRegular, DeleteRegular, MoreVerticalRegular, StarRegular, VehicleCarProfileRegular } from "@fluentui/react-icons";
import { useNavigate } from "react-router-dom";

import { cardGradientClass } from "../../lib/cardGradient";
import { strings } from "../../lib/strings";
import ListingMenu from "../owner/ListingMenu";

const t=strings.vehicles

// Large photo card of a vehicle (8a): photo, dark fade at the bottom, name, colour and year, plate, the "Predvolené" pill
// and the three dots. Without a photo the card gets the colour stored with the vehicle and a car icon.
// The menu is drawn outside the card (the card clips its content), like the spot card.
export default function VehicleCard({vehicle,menuOpen,onMenu,onCloseMenu,onMakeDefault,onDelete}){
    const navigate=useNavigate()
    const name=vehicle.brand+" "+vehicle.model
    const details=[vehicle.color,vehicle.year].filter(Boolean).join(", ")
    const items=[
        {key:"edit",label:t.menu.edit,icon:EditRegular,onClick:()=>navigate("/profile/vehicles/"+vehicle.id+"/edit")},
        // The default vehicle has nothing to switch to.
        ...(vehicle.is_default?[]:[{key:"default",label:t.menu.makeDefault,icon:StarRegular,onClick:onMakeDefault}]),
        {key:"delete",label:t.menu.delete,icon:DeleteRegular,onClick:onDelete,danger:true},
    ]
    return(
        <div className="relative">
            <article className={"relative h-52 overflow-hidden rounded-photo text-on-ink shadow-card "+(vehicle.photo?"bg-surface-sunken":cardGradientClass(vehicle.card_gradient))}>
                {vehicle.photo
                    ?<img src={vehicle.photo} alt="" className="size-full object-cover"/>
                    :<VehicleCarProfileRegular fontSize={64} aria-hidden="true" className="absolute inset-0 m-auto opacity-70"/>}
                <div aria-hidden="true" className="absolute inset-0 bg-photo-fade-card"/>
                {vehicle.is_default&&(
                    <span className="absolute top-3 left-3 flex h-7 items-center gap-1.5 rounded-full bg-chip-on-photo px-2.5 text-caption">
                        <CheckmarkCircleRegular fontSize={16} aria-hidden="true"/>
                        {t.defaultPill}
                    </span>
                )}
                <div className="absolute inset-x-4 bottom-3.5 flex items-end justify-between gap-3">
                    <div className="flex min-w-0 flex-col">
                        <h2 className="truncate text-num-photo">{name}</h2>
                        <p className="text-label-sm text-on-photo-muted">{details}</p>
                    </div>
                    <p className="flex-none text-body font-bold tracking-plate whitespace-nowrap">{vehicle.plate}</p>
                </div>
                <button
                    type="button"
                    onClick={onMenu}
                    aria-label={t.options+" "+name}
                    aria-haspopup="menu"
                    aria-expanded={menuOpen}
                    className="press absolute top-3 right-3 flex size-10 items-center justify-center rounded-full bg-chip-on-photo focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                    <MoreVerticalRegular fontSize={20} aria-hidden="true"/>
                </button>
            </article>
            {menuOpen&&<ListingMenu label={t.options} items={items} onClose={onCloseMenu}/>}
        </div>
    )
}

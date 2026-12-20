import { CarProfile } from "@phosphor-icons/react";

// The car icon (Phosphor, Regular). Phosphor icons take `size`, the rest of the app passes `fontSize`, so this accepts both.
export default function CarIcon({fontSize,size,...props}){
    return <CarProfile size={size??fontSize??24} {...props}/>
}

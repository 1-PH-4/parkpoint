import { strings } from "../../lib/strings";

const t=strings.spotDetail
const carPlural=new Intl.PluralRules("sk")

// 210 -> "2,1 m", with a non-breaking space so the unit never wraps away from the number. null = no limit.
export function formatHeight(cm){
    if(cm===null) return t.noHeightLimit
    const metres=(cm/100).toLocaleString("sk-SK",{minimumFractionDigits:0,maximumFractionDigits:2})
    return metres+" m"
}

// "Staré Mesto, Košice" (or "Hlavná 41, Košice" for an address): the part, then the real city. A village that is its own city
// (Margecany) is written once. Without a city (the server does not send one yet) only the part is shown, never a guessed city.
export const formatArea=(part,city)=>!city||part===city?part:part+", "+city

// 1 auto, 2 autá, 5 áut (Slovak has three forms).
export function formatCapacity(count){
    const form=carPlural.select(count)
    return count+" "+(t.cars[form]??t.cars.other)
}

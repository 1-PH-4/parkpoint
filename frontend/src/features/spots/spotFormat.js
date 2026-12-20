import { strings } from "../../lib/strings";

const t=strings.spotDetail
const carPlural=new Intl.PluralRules("sk")

// 210 -> "2,1 m", with a non-breaking space so the unit never wraps away from the number. null = no limit.
export function formatHeight(cm){
    if(cm===null) return t.noHeightLimit
    const metres=(cm/100).toLocaleString("sk-SK",{minimumFractionDigits:0,maximumFractionDigits:2})
    return metres+" m"
}

// "Staré Mesto, Košice"; a village that is its own city (Margecany) is written once.
export const formatArea=(district,city)=>district===city?district:district+", "+city

// 1 auto, 2 autá, 5 áut (Slovak has three forms).
export function formatCapacity(count){
    const form=carPlural.select(count)
    return count+" "+(t.cars[form]??t.cars.other)
}

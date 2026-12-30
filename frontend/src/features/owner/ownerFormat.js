import { strings } from "../../lib/strings";

const t=strings.owner
const plural=new Intl.PluralRules("sk")

export const countText=(count)=>count?count+" "+t.reservationCount[plural.select(count)]:t.noReservations

// "Jana H.": the server never sends the whole surname.
export const shortName=({first_name,last_initial})=>first_name+(last_initial?" "+last_initial+".":"")

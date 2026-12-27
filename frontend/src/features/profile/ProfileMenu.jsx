import {
    BuildingMultipleRegular, DocumentTextRegular, FolderRegular, InfoRegular, PaymentRegular,
    QuestionCircleRegular, ReceiptRegular, SettingsRegular, ShieldCheckmarkRegular,
    TextPercentRegular,
} from "@fluentui/react-icons";
import { SignOut } from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";

import CarFrontIcon from "../../components/CarFrontIcon";
import ListRow, { ListGroup } from "../../components/ListRow";
import useMode from "../../hooks/useMode";
import usePaymentMethods from "../../hooks/usePaymentMethods";
import useVehicleList from "../../hooks/useVehicleList";
import { strings } from "../../lib/strings";
import { clearRecentSearches } from "../map/useRecentSearches";

const p=strings.profile

// Phosphor icons take `size`, ListRow passes `fontSize`.
const SignOutIcon=({fontSize,...props})=><SignOut size={fontSize} {...props}/>

// Rows that only exist in owner mode. They sit directly under the switch, above the shared group.
const ownerRows=[
    {icon:ReceiptRegular,label:p.payouts},
    {icon:BuildingMultipleRegular,label:p.business},
    {icon:DocumentTextRegular,label:p.declaration},
    {icon:TextPercentRegular,label:p.tax},
]

// The rows of Profil as drawn in 7a (customer) and 7b (owner).
// shortcut: rows without a screen yet do nothing when tapped.
export default function ProfileMenu(){
    const {owner,prefix}=useMode()
    const navigate=useNavigate()
    const {vehicles}=useVehicleList()
    const card=usePaymentMethods().methods.find((method)=>method.is_default)

    const rows=owner?ownerRows:[
        {icon:CarFrontIcon,label:p.vehicles,value:vehicles.length?String(vehicles.length):undefined,onClick:()=>navigate("/profile/vehicles")},
        {icon:PaymentRegular,label:p.payments,value:card&&strings.payments.brands[card.brand]+" "+card.last4,onClick:()=>navigate("/profile/payment-methods")},
    ]

    return(
        <>
            {/* 56px a row plus the 2px border: a fixed height, so the card can change it smoothly. */}
            <ListGroup style={{height:"calc("+rows.length*3.5+"rem + 2px)"}} className="transition-height overflow-hidden">
                {rows.map((row)=><ListRow key={row.label} {...row} inset/>)}
            </ListGroup>
            <ListGroup>
                <ListRow icon={SettingsRegular} label={p.settings} onClick={()=>navigate(prefix+"/profile/settings")}/>
                <ListRow icon={FolderRegular} label={p.cases}/>
                <ListRow icon={QuestionCircleRegular} label={p.help}/>
                <ListRow icon={DocumentTextRegular} label={p.terms}/>
                <ListRow icon={ShieldCheckmarkRegular} label={p.privacy}/>
                <ListRow icon={InfoRegular} label={p.about}/>
            </ListGroup>
            <ListGroup>
                <ListRow icon={SignOutIcon} label={p.logout} caret={false} danger onClick={()=>{
                    clearRecentSearches()
                    navigate("/login",{replace:true})
                }}/>
            </ListGroup>
        </>
    )
}

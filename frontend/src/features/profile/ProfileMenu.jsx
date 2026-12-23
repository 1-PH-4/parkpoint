import {
    BuildingMultipleRegular, DocumentTextRegular, FolderRegular, InfoRegular, PaymentRegular,
    QuestionCircleRegular, ReceiptRegular, SettingsRegular, ShieldCheckmarkRegular,
    TextPercentRegular, VehicleCarProfileRegular,
} from "@fluentui/react-icons";
import { SignOut } from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";

import ListRow, { ListGroup } from "../../components/ListRow";
import useMode from "../../hooks/useMode";
import { strings } from "../../lib/strings";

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

    return(
        <>
            {owner?(
                <ListGroup>
                    {ownerRows.map((row)=><ListRow key={row.label} {...row}/>)}
                </ListGroup>
            ):(
                <ListGroup>
                    <ListRow icon={VehicleCarProfileRegular} label={p.vehicles} onClick={()=>navigate("/profile/vehicles")}/>
                    <ListRow icon={PaymentRegular} label={p.payments} onClick={()=>navigate("/profile/payment-methods")}/>
                </ListGroup>
            )}
            <ListGroup>
                <ListRow icon={SettingsRegular} label={p.settings} onClick={()=>navigate(prefix+"/profile/settings")}/>
                <ListRow icon={FolderRegular} label={p.cases}/>
                <ListRow icon={QuestionCircleRegular} label={p.help}/>
                <ListRow icon={DocumentTextRegular} label={p.terms}/>
                <ListRow icon={ShieldCheckmarkRegular} label={p.privacy}/>
                <ListRow icon={InfoRegular} label={p.about}/>
            </ListGroup>
            <ListGroup>
                <ListRow icon={SignOutIcon} label={p.logout} caret={false} danger onClick={()=>navigate("/login",{replace:true})}/>
            </ListGroup>
        </>
    )
}

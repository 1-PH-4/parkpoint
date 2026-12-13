import {
    AlertRegular, BuildingMultipleRegular, DocumentTextRegular, FolderRegular, InfoRegular, PaymentRegular,
    QuestionCircleRegular, ReceiptRegular, SettingsRegular, ShieldCheckmarkRegular,
    TextPercentRegular, VehicleCarProfileRegular,
} from "@fluentui/react-icons";
import { SignOut } from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";

import ListRow, { ListGroup } from "../../components/ListRow";
import useMode from "../../hooks/useMode";
import { strings } from "../../lib/strings";

const p=strings.profile

// Rows that only exist in owner mode. They sit directly under the switch, above the customer groups.
const ownerRows=[
    {icon:ReceiptRegular,label:p.payouts},
    {icon:BuildingMultipleRegular,label:p.business},
    {icon:DocumentTextRegular,label:p.declaration},
    {icon:TextPercentRegular,label:p.tax},
]

export default function ProfileMenu(){
    const {owner,prefix}=useMode()
    const navigate=useNavigate()
    const openNotifications=()=>navigate(prefix+"/notifications")

    return(
        <>
            {owner&&(
                <ListGroup>
                    {ownerRows.map((row)=><ListRow key={row.label} {...row}/>)}
                </ListGroup>
            )}
            <ListGroup>
                <ListRow icon={VehicleCarProfileRegular} label={p.vehicles}/>
                <ListRow icon={PaymentRegular} label={p.payments}/>
                <ListRow icon={AlertRegular} label={p.notifications} onClick={openNotifications}/>
                <ListRow icon={SettingsRegular} label={p.settings}/>
            </ListGroup>
            <ListGroup>
                <ListRow icon={FolderRegular} label={p.cases}/>
                <ListRow icon={QuestionCircleRegular} label={p.help}/>
                <ListRow icon={DocumentTextRegular} label={p.terms}/>
                <ListRow icon={ShieldCheckmarkRegular} label={p.privacy}/>
                <ListRow icon={InfoRegular} label={p.about}/>
            </ListGroup>
            <ListGroup>
                <ListRow icon={SignOut} label={p.logout} caret={false}/>
            </ListGroup>
        </>
    )
}

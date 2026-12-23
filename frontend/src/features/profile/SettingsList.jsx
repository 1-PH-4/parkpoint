import {
    DarkThemeRegular, DeleteRegular, DocumentArrowLeftRegular, KeyRegular, ShieldKeyholeRegular,
} from "@fluentui/react-icons";
import { useNavigate } from "react-router-dom";

import { APP_NOW } from "../../api/clock";
import googleLogo from "../../assets/google.svg";
import ListRow, { ListGroup } from "../../components/ListRow";
import useAppearance from "../../hooks/useAppearance";
import useMode from "../../hooks/useMode";
import useProfile from "../../hooks/useProfile";
import { formatDateWithYear } from "../../lib/formatDate";
import { strings } from "../../lib/strings";
import { withdrawalDeadline } from "../../lib/withdrawal";

const t=strings.settings

// The 20px logo in the 24px icon box ListRow expects.
const GoogleIcon=({className})=>(
    <span aria-hidden="true" className={"flex w-6 justify-center "+className}><img src={googleLogo} alt="" className="size-5"/></span>
)

function Section({label,children}){
    return(
        <section className="flex flex-col gap-2">
            <h2 className="text-segment text-ink-soft">{label}</h2>
            <ListGroup>{children}</ListGroup>
        </section>
    )
}

// The groups of Nastavenia a bezpečnosť (7f). shortcut: only Vzhľad has a screen; the other rows do nothing yet.
export default function SettingsList(){
    const {prefix}=useMode()
    const navigate=useNavigate()
    const appearance=useAppearance()
    const deadline=withdrawalDeadline(useProfile().registered_at,APP_NOW)

    return(
        <div className="flex flex-col gap-5.5 p-4">
            <ListGroup>
                <ListRow icon={DarkThemeRegular} label={t.appearance} value={t.themes[appearance]} onClick={()=>navigate(prefix+"/profile/settings/appearance")}/>
            </ListGroup>
            <Section label={t.signIn}>
                <ListRow icon={KeyRegular} label={t.password} value={t.change}/>
                <ListRow icon={GoogleIcon} label={t.google} value={t.connected}/>
            </Section>
            <Section label={t.privacy}>
                <ListRow icon={ShieldKeyholeRegular} label={t.permissions}/>
                {deadline&&<ListRow icon={DocumentArrowLeftRegular} label={t.withdraw} value={t.withdrawUntil.replace("{date}",formatDateWithYear(deadline))}/>}
            </Section>
            <ListGroup>
                <ListRow icon={DeleteRegular} label={t.deleteAccount} caret={false} danger/>
            </ListGroup>
        </div>
    )
}

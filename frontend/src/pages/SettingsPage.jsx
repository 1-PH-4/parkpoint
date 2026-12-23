import DetailHeader from "../components/DetailHeader";
import useBack from "../hooks/useBack";
import useMode from "../hooks/useMode";
import SettingsList from "../features/profile/SettingsList";
import { strings } from "../lib/strings";

// Nastavenia a bezpečnosť, shared by both modes.
export default function SettingsPage(){
    const {owner,prefix}=useMode()
    const goBack=useBack(prefix+"/profile")
    return(
        <div className="flex h-full flex-col bg-surface-muted motion-safe:animate-fade-up">
            <DetailHeader title={strings.settings.title} onBack={goBack} owner={owner}/>
            <div className="min-h-0 flex-1 overflow-y-auto"><SettingsList/></div>
        </div>
    )
}

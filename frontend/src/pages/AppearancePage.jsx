import DetailHeader from "../components/DetailHeader";
import useBack from "../hooks/useBack";
import useMode from "../hooks/useMode";
import AppearancePicker from "../features/profile/AppearancePicker";
import { strings } from "../lib/strings";

// Vzhľad, shared by both modes.
export default function AppearancePage(){
    const {owner,prefix}=useMode()
    const goBack=useBack(prefix+"/profile/settings")
    return(
        <div className="flex h-full flex-col bg-surface-muted motion-safe:animate-fade-up">
            <DetailHeader title={strings.settings.appearance} onBack={goBack} owner={owner}/>
            <div className="min-h-0 flex-1 overflow-y-auto p-4"><AppearancePicker/></div>
        </div>
    )
}

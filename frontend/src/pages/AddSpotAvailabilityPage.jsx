import { WEEK_KEYS } from "../api/ownerAvailability";
import { updateSpotDraft } from "../api/ownerSpotDraft";
import ScheduleEditor from "../features/owner/ScheduleEditor";
import useBack from "../hooks/useBack";
import useSpotDraft from "../hooks/useSpotDraft";
import { strings } from "../lib/strings";

const emptyWeek=Object.fromEntries(WEEK_KEYS.map((key)=>[key,null]))

// Dostupnosť in creation mode (5d): the same weekly schedule as for a saved spot, but it works on the wizard draft. "Uložiť rozvrh"
// writes the windows into the draft and closes the screen; leaving by the back arrow drops the changes. A spot that does not exist
// has no reservations and no one-off windows, so there are no questions, no "Kalendár a výnimky" link and no note about reservations.
export default function AddSpotAvailabilityPage(){
    const draft=useSpotDraft()
    const goBack=useBack("/owner/spots/new/price")

    const save=(windows)=>{
        const week={...emptyWeek}
        windows.forEach(({day,from,to})=>{week[day]={from,to}})
        updateSpotDraft({weekly_windows:week})
    }

    return(
        <ScheduleEditor
            initial={draft.weekly_windows??emptyWeek}
            intro={strings.owner.wizard.availabilityIntro}
            onBack={goBack}
            onSave={save}
        />
    )
}

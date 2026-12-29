import { AddRegular, HomeRegular, SubtractRegular, WeatherSunnyRegular } from "@fluentui/react-icons";
import { useOutletContext } from "react-router-dom";

import { updateSpotDraft } from "../api/ownerSpotDraft";
import Input from "../components/Input";
import EditShell from "../features/owner/EditShell";
import WizardHeader from "../features/owner/WizardHeader";
import useSpotDraft from "../hooks/useSpotDraft";
import { strings } from "../lib/strings";

const t=strings.owner.wizard.details
const MIN_HEIGHT_CM=100
const MAX_HEIGHT_CM=300
const HEIGHT_STEP_CM=10
const MIN_CARS=1
const MAX_CARS=10
const MAX_NAME=100

const types=[
    {value:"outdoor",label:t.outdoor,hint:t.outdoorHint,icon:WeatherSunnyRegular},
    {value:"covered",label:t.covered,hint:t.coveredHint,icon:HomeRegular},
]

// One tile (design.md, Wizard, type tile): a white card with a soft shadow; the selected one instead has a 2px `accent` edge, the pale `accent-tint` fill and an
// `accent` glyph, one of the three places where the wizard may use orange for a selection.
function TypeTile({type,selected,onSelect}){
    const Icon=type.icon
    return(
        <button
            type="button"
            aria-pressed={selected}
            onClick={onSelect}
            className={"press flex flex-col gap-2 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink "+(selected?"border-2 border-accent bg-accent-tint p-3.5":"bg-surface p-4 shadow-group")}
        >
            <Icon fontSize={26} aria-hidden="true" className={selected?"text-accent":"text-ink"}/>
            <span className="flex flex-col">
                <span className="text-subhead font-bold">{type.label}</span>
                <span className="text-label-sm text-ink-muted">{type.hint}</span>
            </span>
        </button>
    )
}

const stepButton="press flex size-10 flex-none items-center justify-center rounded-full border border-border-control bg-surface disabled:text-ink-subtle active:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"

// A row of the grouped list with a 40px stepper: label at the left, − value + at the right.
function StepperRow({label,value,unit,onLess,onMore,lessDisabled,moreDisabled,last}){
    return(
        <div className={"flex min-h-16 items-center gap-3 "+(last?"":"border-b border-border")}>
            <span className="flex-1 text-subhead">{label}</span>
            <button type="button" aria-label={t.less+": "+label} disabled={lessDisabled} onClick={onLess} className={stepButton}>
                <SubtractRegular fontSize={18} aria-hidden="true"/>
            </button>
            <span className="tnum min-w-14 text-center text-num-card font-extrabold">
                {value}
                {unit&&<span className="ml-1 text-segment text-ink-soft">{unit}</span>}
            </span>
            <button type="button" aria-label={t.more+": "+label} disabled={moreDisabled} onClick={onMore} className={stepButton}>
                <AddRegular fontSize={18} aria-hidden="true"/>
            </button>
        </div>
    )
}

// Pridať miesto 2 of 5, Miesto (6b): name, type, the highest vehicle (shown in metres, kept in centimetres like the backend) and the
// number of cars. Every change goes straight into the draft, so the back arrow keeps what was entered.
// The mockup draws no way to leave the height empty, so this step always gives a height (100-300 cm); only a spot without
// a limit (mock spot 6) has null, and 5c shows that.
export default function AddSpotDetailsPage(){
    const {go,close}=useOutletContext()
    const draft=useSpotDraft()
    const height=draft.max_vehicle_height_cm
    const metres=(height/100).toLocaleString("sk-SK",{minimumFractionDigits:1,maximumFractionDigits:1})
    const step=(patch)=>updateSpotDraft(patch)

    return(
        <EditShell
            title={t.title}
            header={<WizardHeader step={2} onBack={()=>go("location")} onClose={close}/>}
            saveLabel={strings.owner.wizard.next}
            saveDisabled={!draft.name.trim()||!draft.spot_type}
            draftKey={draft.name+draft.spot_type}
            onSave={()=>{}}
            onSaved={()=>go("entry")}
        >
            <div className="flex flex-col gap-5.5 pt-6 pb-4">
                <h1 className="px-4 text-title-wizard">{t.title}</h1>
                <div className="px-4">
                    <Input label={t.name} value={draft.name} onChange={(name)=>step({name})} placeholder={t.namePlaceholder} maxLength={MAX_NAME}/>
                </div>
                <div role="group" aria-label={t.type} className="flex flex-col gap-2 px-4">
                    <span className="text-label">{t.type}</span>
                    <div className="grid grid-cols-2 gap-3">
                        {types.map((type)=><TypeTile key={type.value} type={type} selected={draft.spot_type===type.value} onSelect={()=>step({spot_type:type.value})}/>)}
                    </div>
                </div>
                <div className="mx-4 rounded-lg bg-surface px-4 shadow-group">
                    <StepperRow
                        label={t.maxHeight}
                        value={metres}
                        unit={t.metre}
                        lessDisabled={height<=MIN_HEIGHT_CM}
                        moreDisabled={height>=MAX_HEIGHT_CM}
                        onLess={()=>step({max_vehicle_height_cm:height-HEIGHT_STEP_CM})}
                        onMore={()=>step({max_vehicle_height_cm:height+HEIGHT_STEP_CM})}
                    />
                    <StepperRow
                        last
                        label={t.cars}
                        value={String(draft.capacity)}
                        lessDisabled={draft.capacity<=MIN_CARS}
                        moreDisabled={draft.capacity>=MAX_CARS}
                        onLess={()=>step({capacity:draft.capacity-1})}
                        onMore={()=>step({capacity:draft.capacity+1})}
                    />
                </div>
            </div>
        </EditShell>
    )
}

import { ChevronLeftRegular, DismissRegular } from "@fluentui/react-icons";

import { strings } from "../../lib/strings";

export const WIZARD_STEPS=5
const t=strings.owner.wizard

// The progress of the add-a-spot wizard: five 4px segments, `accent` for the steps reached, `border` for those to come.
// Decoration for the eye; the step is also said in words for a screen reader.
export function WizardSegments({step}){
    return(
        <div role="img" aria-label={t.progress.replace("{step}",step).replace("{total}",WIZARD_STEPS)} className="flex flex-1 gap-1">
            {Array.from({length:WIZARD_STEPS},(_,index)=>(
                <span key={index} aria-hidden="true" className={"h-1 flex-1 rounded-full "+(index<step?"bg-accent":"bg-border")}/>
            ))}
        </div>
    )
}

const iconButton="press flex size-touch flex-none items-center justify-center rounded-full active:bg-surface-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"

// The top bar of the wizard steps 2 to 5: back, the progress segments and a 44px X that leaves the flow (design.md, Wizard).
export default function WizardHeader({step,onBack,onClose}){
    return(
        <header className="relative z-10 flex-none bg-surface pt-safe-top shadow-bar">
            <div className="flex h-14 items-center gap-3 px-1.5">
                <button type="button" onClick={onBack} aria-label={strings.common.back} className={iconButton}>
                    <ChevronLeftRegular fontSize={24} aria-hidden="true"/>
                </button>
                <WizardSegments step={step}/>
                <button type="button" onClick={onClose} aria-label={t.close} className={iconButton}>
                    <DismissRegular fontSize={22} aria-hidden="true"/>
                </button>
            </div>
        </header>
    )
}

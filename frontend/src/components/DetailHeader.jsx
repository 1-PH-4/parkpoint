import { ChevronLeftRegular } from "@fluentui/react-icons";

import { strings } from "../lib/strings";
import OwnerChip from "./OwnerChip";

// Header of a detail or form screen: a 56px row with back arrow, title, optional owner chip and `right` slot,
// under the safe-area inset (the page draws under the iOS status bar).
// `backDisabled` greys the back button out and ignores it (while a payment is processing).
export default function DetailHeader({title,onBack,owner=false,right,backDisabled=false}){
    return(
        <header className="flex-none bg-surface pt-safe-top">
            <div className="flex h-14 items-center gap-1 px-1.5">
                <button
                    type="button"
                    onClick={backDisabled?undefined:onBack}
                    aria-disabled={backDisabled||undefined}
                    aria-label={strings.common.back}
                    className={"press flex size-touch shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink "+(backDisabled?"opacity-35":"active:bg-surface-active")}
                >
                    <ChevronLeftRegular fontSize={24} aria-hidden="true"/>
                </button>
                <h1 className="min-w-0 flex-1 truncate text-title-lg">{title}</h1>
                {owner&&<OwnerChip className="mr-2.5"/>}
                {right}
            </div>
        </header>
    )
}

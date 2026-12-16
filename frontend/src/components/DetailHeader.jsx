import { ChevronLeftRegular } from "@fluentui/react-icons";

import { strings } from "../lib/strings";
import OwnerChip from "./OwnerChip";

// Header of a detail or form screen: a 56px row with back arrow, title, optional owner chip and `right` slot,
// under the safe-area inset (the page draws under the iOS status bar).
export default function DetailHeader({title,onBack,owner=false,right}){
    return(
        <header className="flex-none bg-surface pt-safe-top">
            <div className="flex h-14 items-center gap-1 px-1.5">
                <button
                    type="button"
                    onClick={onBack}
                    aria-label={strings.common.back}
                    className="flex size-touch shrink-0 items-center justify-center rounded-full active:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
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

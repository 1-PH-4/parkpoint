import { ChevronLeftRegular } from "@fluentui/react-icons";

import { strings } from "../lib/strings";
import OwnerChip from "./OwnerChip";

// 56px header of a detail or form screen: back arrow, title, optional owner chip and `right` slot.
export default function DetailHeader({title,onBack,owner=false,right}){
    return(
        <header className="flex h-14 flex-none items-center gap-1 bg-surface px-1.5">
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
        </header>
    )
}

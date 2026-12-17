import OwnerChip from "./OwnerChip";

// White header of a main screen: title, optional owner chip, optional `right` (the notification button),
// and optional `children` under the title row (the Aktívne / História switch).
// The page draws under the iOS status bar, so the top padding is the safe-area inset plus 16px (the `map-top` token).
export default function ScreenHeader({title,owner=false,right,children}){
    return(
        <header className={"flex flex-none flex-col gap-3.5 bg-surface px-gutter pt-map-top "+(children?"pb-3":"pb-4")}>
            <div className="flex h-10 items-center gap-2.5">
                <h1 className="min-w-0 flex-1 truncate text-title-lg">{title}</h1>
                {owner&&<OwnerChip/>}
                {right}
            </div>
            {children}
        </header>
    )
}

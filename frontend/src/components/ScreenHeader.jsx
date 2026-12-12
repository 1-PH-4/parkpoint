import OwnerChip from "./OwnerChip";

// White header of a main screen: title, optional owner chip, optional `right` (the notification button),
// and optional `children` under the title row (the Aktívne / História switch).
export default function ScreenHeader({title,owner=false,right,children}){
    return(
        <header className={"flex flex-none flex-col gap-3.5 bg-surface px-gutter pt-4 "+(children?"pb-3":"pb-4")}>
            <div className="flex h-10 items-center gap-2.5">
                <h1 className="min-w-0 flex-1 truncate text-title-lg">{title}</h1>
                {owner&&<OwnerChip/>}
                {right}
            </div>
            {children}
        </header>
    )
}

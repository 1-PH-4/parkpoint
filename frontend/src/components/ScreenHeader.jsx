import OwnerChip from "./OwnerChip";

// White header of a main tab screen (Rezervácie, Profil, Moje miesta, Prehľad): a large bold title at the left, optional owner chip,
// optional `right` (the notification button), and optional `children` under the title row (the Aktuálne / História / Uložené tabs).
// Every main screen uses this one header, so the title has the same size and position on all of them (Mapa is the exception: it has no title).
// The page draws under the iOS status bar, so the top padding is the safe-area inset plus 6px. The title row has a fixed height, so a
// button at the right never moves the title; with `children` the tabs sit flush at the bottom, without them the header ends with 12px.
export default function ScreenHeader({title,owner=false,chipClassName="",right,children}){
    return(
        <header className="flex-none bg-surface pt-safe-top">
            <div className={"flex flex-col gap-2.5 px-gutter pt-1.5 "+(children?"":"pb-3")}>
                <div className="flex h-9.5 items-center gap-2.5">
                    <h1 className="min-w-0 flex-1 truncate text-title-main tracking-tight">{title}</h1>
                    {owner&&<OwnerChip className={chipClassName}/>}
                    {right}
                </div>
                {children}
            </div>
        </header>
    )
}

import { HistoryRegular } from "@fluentui/react-icons";
import { useSearchParams } from "react-router-dom";

import OfflineBanner from "../components/OfflineBanner";
import Tabs from "../components/Tabs";
import { CurrentSkeleton, EmptyState, ErrorState, HistorySkeleton } from "../features/bookings/BookingStates";
import CurrentTab from "../features/bookings/CurrentTab";
import HistoryTimeline from "../features/bookings/HistoryTimeline";
import SavedTab from "../features/bookings/SavedTab";
import useBookings from "../features/bookings/useBookings";
import { useOnline } from "../features/map/useMapData";
import { strings } from "../lib/strings";

const t=strings.bookings
const PREFIX="bookings"
const tabs=[
    {value:"current",label:t.tabs.current},
    {value:"history",label:t.tabs.history},
    {value:"saved",label:t.tabs.saved},
]

// Rezervácie: Aktuálne / História / Uložené. The selected tab is in the URL (?tab=), so coming back from a detail
// returns to the same tab.
export default function BookingsPage(){
    const [params,setParams]=useSearchParams()
    const tab=tabs.some((x)=>x.value===params.get("tab"))?params.get("tab"):"current"
    const setTab=(value)=>setParams(value==="current"?{}:{tab:value},{replace:true})
    const online=useOnline()
    const {bookings,status,retry}=useBookings(online)

    // Aktuálne and História need the reservations; Uložené is read from the saved list and works offline.
    const past=bookings.filter((b)=>b.status!=="upcoming")
    let body
    if(tab==="saved") body=<SavedTab/>
    else if(status==="loading") body=!online?<ErrorState message={t.offline}/>:tab==="current"?<CurrentSkeleton/>:<HistorySkeleton/>
    else if(status==="error") body=<ErrorState message={t.error} onRetry={retry}/>
    else if(tab==="current") body=<CurrentTab bookings={bookings}/>
    else body=past.length===0?<EmptyState icon={HistoryRegular} title={t.emptyHistory} hint={t.emptyHistoryHint}/>:<HistoryTimeline bookings={past}/>

    return(
        <div className="flex h-full flex-col bg-surface-muted">
            <header className="flex-none bg-surface pt-safe-top">
                <div className="flex flex-col gap-2.5 px-4 pt-1.5">
                    <h1 className="text-title-main tracking-tight">{t.title}</h1>
                    <Tabs tabs={tabs} value={tab} onChange={setTab} label={t.tabsLabel} idPrefix={PREFIX}/>
                </div>
            </header>
            {!online&&<OfflineBanner>{t.offline}</OfflineBanner>}
            <div className="min-h-0 flex-1 overflow-y-auto">
                <div role="tabpanel" id={PREFIX+"-panel-"+tab} aria-labelledby={PREFIX+"-tab-"+tab} className={"min-h-full "+(tab==="history"?"bg-surface":"")}>
                    {body}
                </div>
            </div>
        </div>
    )
}

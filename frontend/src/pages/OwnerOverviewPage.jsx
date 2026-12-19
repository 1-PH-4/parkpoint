import { CalendarLtrRegular } from "@fluentui/react-icons";

import OfflineBanner from "../components/OfflineBanner";
import OwnerChip from "../components/OwnerChip";
import { EmptyState, ErrorState } from "../features/bookings/BookingStates";
import { useOnline } from "../features/map/useMapData";
import IncomeCard from "../features/owner/IncomeCard";
import OwnerReservationRow from "../features/owner/OwnerReservationRow";
import useOwnerOverview, { isInProgress, isUpcomingToday } from "../features/owner/useOwnerOverview";
import { strings } from "../lib/strings";

const t=strings.owner
const byStart=(a,b)=>Date.parse(a.starts_at)-Date.parse(b.starts_at)
const block="rounded-lg bg-border motion-safe:animate-skeleton"

function Section({title,children}){
    return(
        <section className="flex flex-col gap-2">
            <h2 className="text-segment font-bold text-ink-soft">{title}</h2>
            {children}
        </section>
    )
}

// Grey blocks at the height of the final layout: the income card and two sections with one card each.
function OverviewSkeleton(){
    return(
        <div aria-hidden="true" className="flex flex-col gap-4.5 px-4 pt-3.5 pb-4">
            <div className={block+" h-44 rounded-photo"}/>
            <div className="flex flex-col gap-2">
                <div className={block+" h-5 w-40"}/>
                <div className={block+" h-21"}/>
            </div>
            <div className="flex flex-col gap-2">
                <div className={block+" h-5 w-44"}/>
                <div className={block+" h-21"}/>
            </div>
        </div>
    )
}

// Prehľad (mockup 4a), the main tab of owner mode: the income, the spots occupied now and the reservations still to come today.
// A card opens the owner's reservation detail (4b in progress, 4c upcoming). A section with nothing in it is left out.
export default function OwnerOverviewPage(){
    const online=useOnline()
    const {income,reservations,status,retry}=useOwnerOverview(online)
    const occupied=reservations.filter(isInProgress).sort(byStart)
    const upcoming=reservations.filter(isUpcomingToday).sort(byStart)

    let body
    if(status==="loading") body=online?<OverviewSkeleton/>:<ErrorState message={t.offline}/>
    else if(status==="error") body=<ErrorState message={t.error} onRetry={retry}/>
    else body=(
        <div className="flex flex-col gap-4.5 px-4 pt-3.5 pb-4">
            <IncomeCard income={income}/>
            {occupied.length>0&&(
                <Section title={t.occupiedNow}>
                    {occupied.map((r)=><OwnerReservationRow key={r.id} reservation={r} occupied/>)}
                </Section>
            )}
            {upcoming.length>0&&(
                <Section title={t.upcomingToday}>
                    {upcoming.map((r)=><OwnerReservationRow key={r.id} reservation={r}/>)}
                </Section>
            )}
            {occupied.length===0&&upcoming.length===0&&<EmptyState icon={CalendarLtrRegular} title={t.emptyToday} hint={t.emptyTodayHint}/>}
        </div>
    )

    return(
        <div className="flex h-full flex-col bg-surface-muted">
            <header className="flex-none bg-surface pt-safe-top">
                <div className="flex items-center justify-between gap-3 px-4 pt-1.5 pb-3">
                    <h1 className="min-w-0 truncate text-title-main tracking-tight">{t.overviewTitle}</h1>
                    <OwnerChip/>
                </div>
            </header>
            {!online&&<OfflineBanner>{t.offline}</OfflineBanner>}
            <div className="min-h-0 flex-1 overflow-y-auto">{body}</div>
        </div>
    )
}

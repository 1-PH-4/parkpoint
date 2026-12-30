import { LocationRegular } from "@fluentui/react-icons";

import { getNow } from "../api/clock";
import OfflineBanner from "../components/OfflineBanner";
import ScreenHeader from "../components/ScreenHeader";
import { EmptyState, ErrorState } from "../features/bookings/BookingStates";
import { useOnline } from "../features/map/useMapData";
import IncomeCard from "../features/owner/IncomeCard";
import SpotTodayCard from "../features/owner/SpotTodayCard";
import useOwnerOverview from "../features/owner/useOwnerOverview";
import { minutesFrom, reservationState, touchesDay } from "../lib/dayAxis";
import { localDate } from "../lib/formatDate";
import { strings } from "../lib/strings";

const t=strings.owner
const block="bg-skeleton motion-safe:animate-skeleton"

// Grey blocks at the height of the final layout: the income and two spot cards.
function OverviewSkeleton(){
    return(
        <div aria-hidden="true">
            <div className={block+" h-56"}/>
            <div className="flex flex-col gap-3 px-4 pt-4.5">
                <div className={block+" h-5 w-40 rounded-md"}/>
                <div className={block+" h-21 rounded-md"}/>
                <div className={block+" h-21 rounded-md"}/>
            </div>
        </div>
    )
}

// Prehľad (mockup 4a), the main tab of owner mode: the income and one card per spot with what happens on it today.
export default function OwnerOverviewPage(){
    const online=useOnline()
    const {income,spots,reservations,status,retry}=useOwnerOverview(online)
    const now=getNow()
    const today=localDate(now)
    // A reservation that started yesterday and ends today counts too, as on the timeline.
    const todays=reservations.filter((r)=>touchesDay([minutesFrom(today,r.starts_at),minutesFrom(today,r.ends_at)]))

    let body
    if(status==="loading") body=online?<OverviewSkeleton/>:<ErrorState message={t.offline}/>
    else if(status==="error") body=<ErrorState message={t.error} onRetry={retry}/>
    else body=(
        <>
            <IncomeCard income={income}/>
            {spots.length===0?<EmptyState icon={LocationRegular} title={t.spotsEmpty} hint={t.spotsEmptyHint}/>:(
                <section className="flex flex-col gap-3 px-4 pt-4.5 pb-4">
                    <h2 className="-mb-1 text-segment font-bold text-ink-soft">{t.spotsToday}</h2>
                    {spots.map((spot)=>{
                        const own=todays.filter((r)=>r.spot_id===spot.id)
                        return <SpotTodayCard key={spot.id} spot={spot} count={own.length} live={own.some((r)=>reservationState(r,now)==="live")}/>
                    })}
                </section>
            )}
        </>
    )

    return(
        <div className="flex h-full flex-col bg-surface-muted">
            <ScreenHeader title={t.overviewTitle} owner/>
            {!online&&<OfflineBanner>{t.offline}</OfflineBanner>}
            <div className="min-h-0 flex-1 overflow-y-auto">{body}</div>
        </div>
    )
}

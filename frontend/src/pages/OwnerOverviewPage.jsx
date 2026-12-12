import { ClockRegular } from "@fluentui/react-icons";
import { CarProfile } from "@phosphor-icons/react";

import { MOCK_NOW } from "../api/mock/now";
import { mockOwnerIncome } from "../api/mock/ownerIncome";
import { mockOwnerReservations } from "../api/mock/ownerReservations";
import { mockOwnerSpots } from "../api/mock/ownerSpots";
import ScreenHeader from "../components/ScreenHeader";
import IncomeCard from "../features/owner/IncomeCard";
import OwnerReservationRow from "../features/owner/OwnerReservationRow";
import { dayDiff, formatTime, formatTimeRange } from "../lib/formatDate";
import { strings } from "../lib/strings";

const t=strings.owner
const now=new Date(MOCK_NOW)

// shortcut: reads the mock directly; becomes api calls with the backend.
const byStart=(a,b)=>new Date(a.starts_at)-new Date(b.starts_at)
const occupied=mockOwnerReservations.filter((r)=>new Date(r.starts_at)<=now&&now<new Date(r.ends_at)).sort(byStart)
const upcoming=mockOwnerReservations.filter((r)=>new Date(r.starts_at)>now&&dayDiff(r.starts_at,MOCK_NOW)===0).sort(byStart)

// "Mlynská 12 · KE 412 BC": the street of the owner's spot and the customer's plate.
const rowTitle=(r)=>mockOwnerSpots.find((s)=>s.id===r.spot_id).address+" · "+r.license_plate

function Section({title,children}){
    return(
        <section className="flex flex-col gap-2">
            <h2 className="text-heading">{title}</h2>
            <div className="flex flex-col gap-2">{children}</div>
        </section>
    )
}

// Prehľad, the main tab of owner mode.
export default function OwnerOverviewPage(){
    return(
        <div className="flex h-full flex-col bg-surface-muted">
            <ScreenHeader title={t.overviewTitle} owner/>
            <div className="min-h-0 flex-1 overflow-y-auto">
                <div className="flex flex-col gap-6 p-4">
                    <IncomeCard income={mockOwnerIncome}/>
                    <Section title={t.occupiedNow}>
                        {occupied.map((r)=>(
                            <OwnerReservationRow key={r.id} icon={CarProfile} title={rowTitle(r)} subtitle={t.until+" "+formatTime(r.ends_at)}/>
                        ))}
                    </Section>
                    <Section title={t.upcomingToday}>
                        {upcoming.map((r)=>(
                            <OwnerReservationRow key={r.id} icon={ClockRegular} title={rowTitle(r)} subtitle={formatTimeRange(r.starts_at,r.ends_at)}/>
                        ))}
                    </Section>
                </div>
            </div>
        </div>
    )
}

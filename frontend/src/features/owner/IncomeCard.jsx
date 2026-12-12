import { formatAmount } from "../../lib/formatPrice";
import { strings } from "../../lib/strings";
import IncomeChart from "./IncomeChart";

const t=strings.owner

// An amount in num-total with its € small, as in the week and month figures.
function Total({label,value}){
    return(
        <div className="flex flex-col gap-1">
            <span className="text-caption font-medium text-ink-muted">{label}</span>
            <span className="text-num-total">{formatAmount(value)}<span className="text-label-sm">{" €"}</span></span>
        </div>
    )
}

// Income card (design.md): today's amount, the last seven days, and the week and month totals.
// `income.days` ends with today, and today's amount is the chart's last point.
export default function IncomeCard({income}){
    const today=income.days.at(-1).amount
    return(
        <section className="rounded-xl border border-border bg-surface p-3.5 shadow-card">
            <h2 className="text-caption font-medium text-ink-muted">{t.incomeToday}</h2>
            <div className="mt-1 flex items-center gap-2.5">
                <p className="shrink-0 text-num-hero">{formatAmount(today)}<span className="text-num-hero-unit">{" €"}</span></p>
                <IncomeChart days={income.days}/>
            </div>
            <div className="mt-5 grid grid-cols-2 items-baseline gap-3">
                <Total label={t.week} value={income.week_total}/>
                <Total label={t.month} value={income.month_total}/>
            </div>
        </section>
    )
}

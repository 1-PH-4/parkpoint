import { formatAmount } from "../../lib/formatPrice";
import { strings } from "../../lib/strings";
import IncomeChart from "./IncomeChart";

const t=strings.owner

// The week and month figures: a small label and the amount with a small €.
function Total({label,value,className=""}){
    return(
        <div className={className}>
            <p className="text-caption text-ink-soft">{label}</p>
            <p className="tnum flex items-baseline gap-0.75">
                <span className="text-num-md font-extrabold">{formatAmount(value)}</span>
                <span className="text-label-sm font-bold text-ink-soft">€</span>
            </p>
        </div>
    )
}

// Income (mockup 4a), a full-width white area under the header, not a card: today's amount over the chart of the last seven days, a dashed line, and the week and month totals.
// `income.days` ends with today, and today's amount is the chart's last point.
export default function IncomeCard({income}){
    const today=income.days.at(-1).amount
    return(
        <section className="border-b border-border bg-surface text-ink">
            <div className="px-4 pt-1.5 pb-3.5">
                <h2 className="text-micro tracking-micro text-ink-soft uppercase">{t.incomeToday}</h2>
                <p className="tnum mt-0.5 flex items-baseline gap-1.5">
                    <span className="text-num-ticket tracking-hero">{formatAmount(today)}</span>
                    <span className="text-heading text-ink-soft">€</span>
                </p>
                <div className="mt-2">
                    <IncomeChart days={income.days}/>
                </div>
            </div>
            <div className="relative grid grid-cols-2 px-4 pt-3 pb-4">
                <span aria-hidden="true" className="absolute inset-x-4 top-0 border-t-2 border-dashed border-border"/>
                <Total label={t.week} value={income.week_total}/>
                <Total label={t.month} value={income.month_total} className="border-l border-border pl-4"/>
            </div>
        </section>
    )
}

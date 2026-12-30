import { strings } from "../../lib/strings";

const t=strings.owner.timeline

// The seven days over the timeline, today first. A closed day is crossed out but can be opened; an orange dot marks a
// day with a reservation. `days` come from sevenDays, each with `closed` and `reserved`.
export default function WeekStrip({days,selected,today,onSelect}){
    return(
        <div role="group" aria-label={t.dayGroup} className="flex justify-between px-3 pt-1 pb-3">
            {days.map((day)=>{
                const on=day.date===selected
                const look=on?"bg-ink-fill text-on-ink":(day.date===today?"bg-today-fill shadow-today ":"")+(day.closed?"text-border-strong":"text-ink")
                return(
                    <button
                        key={day.date}
                        type="button"
                        aria-pressed={on}
                        aria-current={day.date===today?"date":undefined}
                        aria-label={[day.date===today&&strings.dates.todayCap,strings.dates.dayNames[day.name]+" "+day.number+". "+day.month+".",day.closed&&strings.booking.unavailable,day.reserved?t.hasReservation:t.noReservation].filter(Boolean).join(", ")}
                        onClick={()=>onSelect(day.date)}
                        className={"press tnum relative flex h-15.5 w-11.5 flex-col items-center justify-center rounded-md pb-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink "+look}
                    >
                        <span className="text-search-sub">{strings.dates.calendarDays[day.name]}</span>
                        <span className={"text-button "+(day.closed?"line-through":"")}>{day.number}</span>
                        {day.reserved&&<span aria-hidden="true" className="absolute bottom-1.5 size-1.5 rounded-full bg-accent"/>}
                    </button>
                )
            })}
        </div>
    )
}

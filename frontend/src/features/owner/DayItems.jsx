import { AddRegular, ArrowClockwiseRegular, CalendarCheckmarkRegular } from "@fluentui/react-icons";

import Button from "../../components/Button";
import { strings } from "../../lib/strings";
import { windowText } from "../../lib/timeWindow";

const t=strings.owner.calendarScreen

// One row of the day list: an icon, the time range and a line under it, at most one text action at the right.
function Row({icon:Icon,time,line,struck=false,action,onAction}){
    return(
        <div className="flex min-h-16 items-center gap-3 border-b border-border px-4 py-2.5 last:border-b-0">
            <Icon fontSize={24} aria-hidden="true" className="flex-none text-ink-muted"/>
            <div className="flex min-w-0 flex-1 flex-col">
                <span className={"tnum text-body "+(struck?"text-ink-muted line-through":"")}>{time}</span>
                <span className="text-body-sm text-ink-muted">{line}</span>
            </div>
            {action&&<button type="button" onClick={onAction} className="press rounded-full active:bg-surface-muted min-h-touch flex-none px-1 text-button-sm whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">{action}</button>}
        </div>
    )
}

const range=windowText

// What the selected day shows (design.md, Dostupnosť miesta). `day` is what getDayItems returns: the day's windows and its reservations.
// A window with a confirmed reservation has no action (the whole window is locked); the reservation is listed under it.
// A day without a window offers "Pridať jednorazové okno"; a day with one does not.
export default function DayItems({day,onBlock,onActivate,onRemove,onAdd}){
    const {items,reservations}=day
    return(
        <div className="flex flex-col gap-3">
            {!items.length&&(
                <>
                    <p className="text-body-sm text-ink-muted">{t.noWindow}</p>
                    <Button variant="text" onClick={onAdd}>
                        <AddRegular fontSize={20} aria-hidden="true"/>
                        {t.addOneOff}
                    </Button>
                </>
            )}
            {(items.length>0||reservations.length>0)&&(
                <div className="overflow-hidden rounded-lg border border-border bg-surface shadow-card">
                    {items.map((item)=>{
                        if(item.reserved) return <Row key={item.kind} icon={item.kind==="one_off"?AddRegular:ArrowClockwiseRegular} time={range(item)} line={t.reservedWindow}/>
                        if(item.kind==="blocked") return <Row key={item.kind} icon={ArrowClockwiseRegular} time={range(item)} struck line={t.blocked} action={t.activate} onAction={()=>onActivate(item)}/>
                        if(item.kind==="one_off") return <Row key={item.kind} icon={AddRegular} time={range(item)} line={t.oneOff} action={t.remove} onAction={()=>onRemove(item)}/>
                        return <Row key={item.kind} icon={ArrowClockwiseRegular} time={range(item)} line={t.regular} action={t.block} onAction={()=>onBlock(item)}/>
                    })}
                    {reservations.map((r)=>(
                        <Row key={r.from} icon={CalendarCheckmarkRegular} time={range(r)} line={t.reservation.replace("{plate}",r.plate)}/>
                    ))}
                </div>
            )}
        </div>
    )
}

import { CheckmarkRegular } from "@fluentui/react-icons";

import { APP_NOW } from "../../api/clock";
import { dayDiff } from "../../lib/formatDate";
import { strings } from "../../lib/strings";
import NotificationCard from "./NotificationCard";

const t=strings.notifications

// Newest first, in three groups by day (by the mock clock). A group with no notifications is not shown.
function groupByDay(notifications){
    const newestFirst=[...notifications].sort((a,b)=>new Date(b.created_at)-new Date(a.created_at))
    const diff=(n)=>dayDiff(n.created_at,APP_NOW)
    return [
        {title:t.today,items:newestFirst.filter((n)=>diff(n)>=0)},
        {title:t.yesterday,items:newestFirst.filter((n)=>diff(n)===-1)},
        {title:t.older,items:newestFirst.filter((n)=>diff(n)<-1)},
    ].filter((group)=>group.items.length>0)
}

// The groups (10a, 10b). "Označiť všetko ako prečítané" sits on the row of the first group's heading, as drawn.
export default function NotificationList({notifications,onRead,onReadAll}){
    return(
        <div className="flex flex-col gap-6 px-4 pt-4 pb-6">
            {groupByDay(notifications).map((group,index)=>(
                <section key={group.title} className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-3">
                        <h2 className="text-heading">{group.title}</h2>
                        {index===0&&(
                            <button
                                type="button"
                                onClick={onReadAll}
                                className="press rounded-full active:bg-surface-active -my-2.5 -mr-1 flex min-h-touch items-center gap-2 px-1 text-button-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                            >
                                <CheckmarkRegular fontSize={20} aria-hidden="true"/>
                                {t.markAllRead}
                            </button>
                        )}
                    </div>
                    <div className="flex flex-col gap-3">
                        {group.items.map((n)=><NotificationCard key={n.id} notification={n} onRead={()=>onRead(n.id)}/>)}
                    </div>
                </section>
            ))}
        </div>
    )
}

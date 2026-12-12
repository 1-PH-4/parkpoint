import { CheckmarkRegular } from "@fluentui/react-icons";

import { MOCK_NOW } from "../../api/mock/now";
import { dayDiff } from "../../lib/formatDate";
import { strings } from "../../lib/strings";
import NotificationCard from "./NotificationCard";

const t=strings.notifications

// Newest first, in three groups by day. A group with no notifications is not shown.
function groupByDay(notifications){
    const newestFirst=[...notifications].sort((a,b)=>new Date(b.created_at)-new Date(a.created_at))
    const diff=(n)=>dayDiff(n.created_at,MOCK_NOW)
    return [
        {title:t.today,items:newestFirst.filter((n)=>diff(n)>=0)},
        {title:t.yesterday,items:newestFirst.filter((n)=>diff(n)===-1)},
        {title:t.older,items:newestFirst.filter((n)=>diff(n)<-1)},
    ].filter((group)=>group.items.length>0)
}

export default function NotificationList({notifications}){
    return(
        <div className="flex flex-col gap-2 px-4 pt-4 pb-6">
            {/* Pulled up and to the right so the 44px target does not push the list down. Does nothing yet (UI only). */}
            <button
                type="button"
                className="-mt-2 -mr-1 -mb-1 flex min-h-touch items-center gap-2 self-end px-1 text-button-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
                <CheckmarkRegular fontSize={20} aria-hidden="true"/>
                {t.markAllRead}
            </button>
            <div className="flex flex-col gap-6">
                {groupByDay(notifications).map((group)=>(
                    <section key={group.title} className="flex flex-col gap-2">
                        <h2 className="text-heading">{group.title}</h2>
                        <div className="flex flex-col gap-3">
                            {group.items.map((n)=><NotificationCard key={n.id} notification={n}/>)}
                        </div>
                    </section>
                ))}
            </div>
        </div>
    )
}

import { AlertRegular } from "@fluentui/react-icons";

import { markAllNotificationsRead, markNotificationRead } from "../api/notifications";
import DetailHeader from "../components/DetailHeader";
import { EmptyState } from "../features/bookings/BookingStates";
import NotificationList from "../features/notifications/NotificationList";
import useBack from "../hooks/useBack";
import useMode from "../hooks/useMode";
import useNotifications from "../hooks/useNotifications";
import { strings } from "../lib/strings";

const t=strings.notifications

// Notifikácie of the current mode (/notifications for the customer, /owner/notifications for the owner), 10a and 10b.
// The list is static mock data; only the read marks change, in the notification store.
export default function NotificationsPage(){
    const {owner,prefix}=useMode()
    const goBack=useBack(prefix+"/profile")
    const notifications=useNotifications()
    const mode=owner?"owner":"customer"
    return(
        <div className="flex h-full flex-col bg-surface-muted motion-safe:animate-fade-up">
            <DetailHeader title={t.title} owner={owner} onBack={goBack}/>
            <div className="min-h-0 flex-1 overflow-y-auto">
                {notifications.length?(
                    <NotificationList
                        notifications={notifications}
                        onRead={(id)=>markNotificationRead(mode,id)}
                        onReadAll={()=>markAllNotificationsRead(mode)}
                    />
                ):<EmptyState icon={AlertRegular} title={t.empty} hint={t.emptyHint}/>}
            </div>
        </div>
    )
}

import DetailHeader from "../components/DetailHeader";
import useBack from "../hooks/useBack";
import useMode from "../hooks/useMode";
import useNotifications from "../hooks/useNotifications";
import NotificationList from "../features/notifications/NotificationList";
import { strings } from "../lib/strings";

// Notifikácie of the current mode (/notifications for the customer, /owner/notifications for the owner).
export default function NotificationsPage(){
    const {owner,prefix}=useMode()
    const goBack=useBack(prefix+"/profile")
    const notifications=useNotifications()
    return(
        <div className="flex h-full flex-col bg-surface-muted motion-safe:animate-fade-up">
            <DetailHeader title={strings.notifications.title} owner={owner} onBack={goBack}/>
            <div className="min-h-0 flex-1 overflow-y-auto">
                <NotificationList notifications={notifications}/>
            </div>
        </div>
    )
}

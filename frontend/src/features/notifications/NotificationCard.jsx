import {
    AlertRegular, BuildingMultipleRegular, CalendarCheckmarkRegular, CheckmarkCircleRegular, ClockRegular,
    DismissCircleRegular, ErrorCircleRegular, InfoRegular, KeyRegular, PaymentRegular,
} from "@fluentui/react-icons";

import { MOCK_NOW } from "../../api/mock/now";
import { dayDiff, formatShortDate, formatTime } from "../../lib/formatDate";
import { strings } from "../../lib/strings";

// One icon per kind of notification (the kinds are the server's `kind` values).
const icons={
    booking_ending:ClockRegular,
    booking_starting:ClockRegular,
    booking_paid:CalendarCheckmarkRegular,
    code_released:KeyRegular,
    code_changed:KeyRegular,
    payment_failed:PaymentRegular,
    booking_cancelled:DismissCircleRegular,
    terms_changed:InfoRegular,
    new_booking:CalendarCheckmarkRegular,
    listing_published:CheckmarkCircleRegular,
    stripe_unfinished:ErrorCircleRegular,
    registration_unfinished:BuildingMultipleRegular,
}

// Today: the clock time. Yesterday: the word. Older: day and month.
function timeLabel(iso){
    const diff=dayDiff(iso,MOCK_NOW)
    if(diff>=0) return formatTime(iso)
    if(diff===-1) return strings.dates.yesterday
    return formatShortDate(iso)
}

// One notification (10a, 10b; unread and read as in 11i): the icon in a round muted disc, title and text each on one line
// (cut with an ellipsis, specification section 18), the time and, when unread, the orange dot. A tap marks it read; the
// mockup draws no target, so it opens nothing.
export default function NotificationCard({notification,onRead}){
    const Icon=icons[notification.kind]??AlertRegular
    const unread=!notification.is_read
    return(
        <button
            type="button"
            onClick={onRead}
            className="flex min-h-19 w-full items-center gap-3 rounded-lg border border-border bg-surface p-3.5 text-left shadow-map active:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
            <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface-muted">
                <Icon fontSize={22}/>
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
                <span className={"truncate text-body "+(unread?"font-bold":"")}>{notification.title}</span>
                <span className="truncate text-body-sm text-ink-muted">{notification.body}</span>
            </span>
            <span className="flex shrink-0 flex-col items-end gap-2">
                <span className="tnum whitespace-nowrap text-body-sm text-ink-muted">{timeLabel(notification.created_at)}</span>
                {unread&&(
                    <>
                        <span aria-hidden="true" className="size-2 rounded-full bg-accent"/>
                        <span className="sr-only">{strings.notifications.unread}</span>
                    </>
                )}
            </span>
        </button>
    )
}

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

// Title and text are each one line, cut with an ellipsis when they do not fit (specification, section 18).
export default function NotificationCard({notification}){
    const Icon=icons[notification.kind]??AlertRegular
    const unread=!notification.is_read
    return(
        <button
            type="button"
            className="flex min-h-18 w-full items-start gap-3 rounded-lg border border-border bg-surface p-4 text-left shadow-card active:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
            <Icon fontSize={24} aria-hidden="true" className="shrink-0 text-ink-muted"/>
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

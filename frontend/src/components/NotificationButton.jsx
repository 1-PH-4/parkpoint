import { Bell } from "@phosphor-icons/react";

import { strings } from "../lib/strings";

export default function NotificationButton({unread=false,onClick}){
    return(
        <button
            type="button"
            onClick={onClick}
            aria-label={strings.common.notifications}
            className="-my-0.5 -mr-0.5 flex h-touch w-touch shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
            <span className="relative flex size-10 items-center justify-center rounded-full bg-surface-sunken">
                <Bell size={21} weight="bold" aria-hidden="true"/>
                {unread&&(
                    <span className="absolute top-1.5 right-2 flex size-3 items-center justify-center rounded-full bg-surface-sunken">
                        <span className="size-2.25 rounded-full bg-accent"/>
                    </span>
                )}
            </span>
        </button>
    )
}

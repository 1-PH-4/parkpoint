import { AlertFilled } from "@fluentui/react-icons";

import { strings } from "../lib/strings";

export default function NotificationButton({unread=false,onClick}){
    return(
        <button
            type="button"
            onClick={onClick}
            aria-label={strings.common.notifications}
            className="press -my-0.5 -mr-0.5 flex h-touch w-touch shrink-0 items-center justify-center rounded-full active:bg-surface-sunken focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
            {/* design.md: filled Bell 24 in ink, no background; the unread dot has a surface ring. */}
            <span className="relative flex size-10 items-center justify-center">
                <AlertFilled fontSize={24} aria-hidden="true"/>
                {unread&&(
                    <span className="absolute top-1.5 right-2 flex size-3 items-center justify-center rounded-full bg-surface">
                        <span className="size-2.25 rounded-full bg-accent"/>
                    </span>
                )}
            </span>
        </button>
    )
}

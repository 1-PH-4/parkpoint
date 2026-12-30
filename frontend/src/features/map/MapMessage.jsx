import {
    ErrorCircleRegular,
    LocationRegular,
    SpinnerIosRegular,
    WifiOffRegular,
} from "@fluentui/react-icons";

import { strings } from "../../lib/strings";

export default function MapMessage({
                                       status,
                                       children,
                                       onRetry,
                                   }) {
    const icons = {
        loading: SpinnerIosRegular,
        error: ErrorCircleRegular,
        unavailable: ErrorCircleRegular,
        empty: LocationRegular,
        offline: WifiOffRegular,
    };

    const Icon = icons[status] ?? ErrorCircleRegular;

    const appearance = status === "offline"
        ? "border-ink-fill bg-ink-fill text-on-ink"
        : "border-border bg-surface text-ink";

    return (
        <div
            role="status"
            aria-live="polite"
            className={`flex items-center gap-3 rounded-md border p-3 text-body-sm motion-safe:animate-pop-in ${appearance}`}
        >
            <Icon
                fontSize={20}
                aria-hidden="true"
                className={
                    status === "loading"
                        ? "shrink-0 animate-spin motion-reduce:animate-none"
                        : "shrink-0"
                }
            />

            <span className="min-w-0 flex-1">
                {children}
            </span>

            {onRetry && (
                <button
                    type="button"
                    onClick={onRetry}
                    className="press active:bg-surface-active min-h-touch shrink-0 rounded-sm px-2 text-button-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                    {strings.common.retry}
                </button>
            )}
        </div>
    );
}
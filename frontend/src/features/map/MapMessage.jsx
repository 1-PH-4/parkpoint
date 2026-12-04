import {
    CircleNotch,
    MapPin,
    WarningCircle,
    WifiSlash,
} from "@phosphor-icons/react";

import { strings } from "../../lib/strings";

export default function MapMessage({
                                       status,
                                       children,
                                       onRetry,
                                   }) {
    const icons = {
        loading: CircleNotch,
        error: WarningCircle,
        unavailable: WarningCircle,
        empty: MapPin,
        offline: WifiSlash,
    };

    const Icon = icons[status] ?? WarningCircle;

    const appearance = status === "offline"
        ? "border-ink bg-ink text-on-ink"
        : "border-border bg-surface text-ink";

    return (
        <div
            role="status"
            aria-live="polite"
            className={`flex items-center gap-3 rounded-md border p-3 text-body-sm ${appearance}`}
        >
            <Icon
                size={20}
                weight="bold"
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
                    className="min-h-touch shrink-0 rounded-sm px-2 text-button-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                    {strings.common.retry}
                </button>
            )}
        </div>
    );
}
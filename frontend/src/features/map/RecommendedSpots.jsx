import { useLayoutEffect, useRef } from "react";
import { ImageIcon } from "@phosphor-icons/react";

import { formatDistance } from "../../lib/distance";
import { formatPrice } from "../../lib/formatPrice";
import { strings } from "../../lib/strings";

const card =
    "flex w-full items-center gap-3 rounded-lg border border-border bg-surface p-3 text-left shadow-card";

export function SpotPhoto({ spot, className, iconSize }) {
    const url = spot.photos?.[0];

    return (
        <div
            className={
                "flex shrink-0 items-center justify-center overflow-hidden bg-surface-sunken " +
                className
            }
        >
            {url ? (
                <img
                    src={url}
                    alt={spot.name}
                    className="size-full object-cover"
                />
            ) : (
                <ImageIcon
                    size={iconSize}
                    weight="bold"
                    aria-hidden="true"
                    className="text-border-strong"
                />
            )}
        </div>
    );
}

function centreOut(items) {
    const left = items
        .filter((_, index) => index % 2 === 1)
        .reverse();

    const right = items.filter(
        (_, index) => index > 0 && index % 2 === 0,
    );

    return items.length
        ? [...left, items[0], ...right]
        : [];
}

export default function RecommendedSpots({
                                             status,
                                             items = [],
                                             onSelect,
                                         }) {
    const listRef = useRef(null);
    const nearestRef = useRef(null);

    const nearestId = items[0]?.spot.id;
    const ordered = centreOut(items);

    const loading =
        status === "loading" ||
        status === "locating";

    const locationMessage = status === "denied"
        ? strings.map.locationDenied
        : status === "unavailable"
            ? strings.map.locationUnavailable
            : null;

    useLayoutEffect(() => {
        const list = listRef.current;
        const nearest = nearestRef.current;

        if (!list || !nearest) return;

        list.scrollLeft =
            nearest.offsetLeft -
            (list.clientWidth - nearest.offsetWidth) / 2;
    }, [status, nearestId]);

    return (
        <ul
            ref={listRef}
            aria-label={strings.map.recommended}
            aria-busy={loading}
            className="pointer-events-auto flex snap-x snap-mandatory gap-2 overflow-x-auto px-6 scrollbar-none"
        >
            {status === "ready" && ordered.map(({ spot, distance }) => (
                <li
                    key={spot.id}
                    ref={spot.id === nearestId ? nearestRef : null}
                    className="w-full shrink-0 snap-center"
                >
                    <button
                        type="button"
                        onClick={() => onSelect(spot.id)}
                        className={
                            card +
                            " active:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                        }
                    >
                        <SpotPhoto
                            spot={spot}
                            className="h-18 w-24 rounded-sm"
                            iconSize={24}
                        />

                        <span className="flex min-w-0 flex-1 flex-col">
                            <span className="truncate text-heading">
                                {spot.name}
                            </span>

                            <span className="text-body-sm text-ink-muted">
                                {formatDistance(distance)}
                            </span>

                            <span>
                                <span className="text-num-md">
                                    {formatPrice(spot.price)}
                                </span>

                                <span className="text-body-sm text-ink-muted">
                                    {" "}
                                    {strings.common.perHour}
                                </span>
                            </span>
                        </span>
                    </button>
                </li>
            ))}

            {loading && (
                <li className="w-full shrink-0 snap-center">
                    <div
                        aria-hidden="true"
                        className="h-24 w-full rounded-lg bg-border motion-safe:animate-skeleton"
                    />
                </li>
            )}

            {locationMessage && (
                <li className="w-full shrink-0 snap-center">
                    <p
                        role="status"
                        className={
                            card +
                            " min-h-24 text-body-sm text-ink-muted"
                        }
                    >
                        {locationMessage}
                    </p>
                </li>
            )}
        </ul>
    );
}
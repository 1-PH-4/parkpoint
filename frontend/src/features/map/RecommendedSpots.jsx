import { ErrorCircleRegular, ImageRegular } from "@fluentui/react-icons";

import BookmarkButton from "../../components/BookmarkButton";
import CardIconPanel from "../../components/CardIconPanel";
import useSavedSpots from "../../hooks/useSavedSpots";
import useSwipe from "../../hooks/useSwipe";
import { getNextFree } from "../../api/availability";
import { APP_NOW } from "../../api/clock";
import { formatDistance } from "../../lib/distance";
import { formatShortDate } from "../../lib/formatDate";
import { formatAmount } from "../../lib/formatPrice";
import { strings } from "../../lib/strings";

// 110px high (design.md, Nearest-spot card): the photo is flush with the left edge and clipped by the card.
// The width follows the row (screen width minus 15px padding on each side = 360px at 390px), so 7px of the next card shows on any screen.
const card =
    "flex h-27.5 w-full items-center gap-3 overflow-hidden rounded-lg border border-border bg-surface pr-3 text-left shadow-map";

export function SpotPhoto({ spot, className, iconSize }) {
    const url = spot.photos?.[0];

    return (
        <div
            className={
                "flex shrink-0 items-center justify-center overflow-hidden bg-surface-muted " +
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
                <ImageRegular
                    fontSize={iconSize}
                    aria-hidden="true"
                    className="text-border-strong"
                />
            )}
        </div>
    );
}

// Below this many pixels a touch is still a tap on the card.
const TAP_SLOP = 12;
// The row is padded 15px on each side and the cards are 8px apart, so one step = row width - 30 + 8.
const stepOffset = "calc(100% - 22px)";

// "voľné do 18:00", "voľné od 17:00", "voľné zajtra od 08:00": counted from now, with reservations and blocks.
const freeText = (free) => {
    if (!free) return null;
    if (free.kind === "allDay") return strings.map.freeAllDay;
    if (free.kind === "until") return strings.map.freeUntil + " " + free.time;
    if (free.kind === "from") return strings.map.freeFrom + " " + free.time;
    if (free.kind === "tomorrow") return strings.map.freeTomorrowFrom + " " + free.time;
    return strings.map.freeOnDate.replace("{date}", formatShortDate(free.date + "T12:00:00Z")) + " " + free.time;
};

export default function RecommendedSpots({
                                             status,
                                             items = [],
                                             onSelect,
                                             animate = false,
                                             onIntroEnd,
                                         }) {
    const { isSaved, toggle } = useSavedSpots();

    // The nearest spot is the first card, at the left edge: start over whenever the list changes (a new filter).
    // One swipe moves one card (hooks/useSwipe); a step is the row width - 22, see stepOffset.
    const { viewRef, current, setIndex, dragX, dragging, handlers } = useSwipe({
        count: items.length,
        resetKey: items.map(({ spot }) => spot.id).join(","),
        slop: TAP_SLOP,
        inset: 22,
    });

    const loading =
        status === "loading" ||
        status === "locating";

    const locationMessage = status === "unavailable"
        ? strings.map.locationUnavailable
        : null;

    return (
        <div
            ref={viewRef}
            {...handlers}
            // Only the row's own entrance counts, not an animation that bubbles up from a child.
            onAnimationEnd={(event) => event.target === event.currentTarget && onIntroEnd?.()}
            className={"pointer-events-auto touch-pan-y overflow-x-clip" + (animate ? " motion-safe:animate-row-in" : "")}
        >
            <ul
                aria-label={strings.map.recommended}
                aria-busy={loading}
                // The one inline style: Tailwind cannot express a value that changes while the finger moves.
                style={{ transform: "translateX(calc(" + -current + " * " + stepOffset + " + " + dragX + "px))" }}
                className={"flex gap-2 px-3.75 " + (dragging ? "" : "motion-safe:transition-transform motion-safe:duration-200")}
            >
                {status === "ready" && items.map(({ spot, distance }, position) => (
                    <li
                        key={spot.id}
                        className="relative w-full shrink-0"
                    >
                        <button
                            type="button"
                            onClick={() => onSelect(spot.id)}
                            // Tabbing to a card brings it into view.
                            onFocus={() => setIndex(position)}
                            className={
                                card +
                                " press focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                            }
                        >
                            <SpotPhoto
                                spot={spot}
                                className="w-28 self-stretch"
                                iconSize={24}
                            />

                            <span className="flex min-w-0 flex-1 flex-col gap-1">
                                {/* pr-11 keeps a long name clear of the save button in the corner. */}
                                <span className="truncate pr-11 text-heading">
                                    {spot.name}
                                </span>

                                {/* The distance is from the user, so it is missing while the user position is unknown. */}
                                <span className="text-body-sm text-ink-soft">
                                    {[
                                        distance !== null && formatDistance(distance),
                                        freeText(getNextFree(spot, APP_NOW)),
                                    ].filter(Boolean).join(" · ")}
                                </span>

                                <span className="flex items-baseline gap-1.5">
                                    <span className="text-num-md">
                                        {formatAmount(spot.price)}
                                    </span>

                                    <span className="text-body-sm text-ink-muted">
                                        {strings.common.perHour}
                                    </span>
                                </span>
                            </span>
                        </button>
                        {/* The shared saved list, the same button as on the cards of Uložené. A sibling of the card button, not inside it. */}
                        <BookmarkButton
                            small
                            saved={isSaved(spot.id)}
                            pressed={isSaved(spot.id)}
                            label={isSaved(spot.id) ? strings.spotDetail.saved : strings.spotDetail.save}
                            onClick={() => toggle(spot.id)}
                        />
                    </li>
                ))}

                {loading && (
                    <li className="w-full shrink-0">
                        <div
                            aria-hidden="true"
                            className="h-27.5 w-full rounded-lg bg-border motion-safe:animate-skeleton"
                        />
                    </li>
                )}

                {status === "denied" && (
                    <li className="w-full shrink-0">
                        <div role="status" className={card}>
                            <CardIconPanel icon={ErrorCircleRegular}/>
                            <p className="min-w-0 flex-1">
                                <span className="block text-heading">{strings.map.locationOff}</span>
                                <span className="block text-body-sm text-ink-muted">{strings.map.locationOffHint}</span>
                            </p>
                        </div>
                    </li>
                )}

                {locationMessage && (
                    <li className="w-full shrink-0">
                        <p
                            role="status"
                            className={
                                card +
                                " px-4 text-body-sm text-ink-muted"
                            }
                        >
                            {locationMessage}
                        </p>
                    </li>
                )}
            </ul>
        </div>
    );
}
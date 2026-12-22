import { useRef, useState } from "react";
import { ImageRegular } from "@fluentui/react-icons";

import BookmarkButton from "../../components/BookmarkButton";
import useOwnTouchMove from "../../hooks/useOwnTouchMove";
import useSavedSpots from "../../hooks/useSavedSpots";
import { formatDistance } from "../../lib/distance";
import { formatAmount } from "../../lib/formatPrice";
import { strings } from "../../lib/strings";
import { isAllDay } from "../../lib/timeWindow";
import { windowOn } from "./filterSpots";

// 110px high (design.md, Nearest-spot card): the photo is flush with the left edge and clipped by the card.
// The width follows the row (screen width minus 18px padding on each side = 354px at 390px), so 10px of the next card shows on any screen.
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

// Swipe feel (design.md, Recommended spot): a drag past 20% of a card, or a quick flick, moves one card.
const SWIPE_RATIO = 0.2;
const FLICK_SPEED = 0.4;
// Below this many pixels a touch is still a tap on the card.
const TAP_SLOP = 12;
// The row is padded 18px on each side and the cards are 8px apart, so one step = row width - 36 + 8.
const stepOffset = "calc(100% - 28px)";

// "voľné do 18:00" for the spot's window of the day; nothing when there is none.
const freeText = (window) =>
    window && (isAllDay(window) ? strings.map.freeAllDay : strings.map.freeUntil + " " + window.to);

export default function RecommendedSpots({
                                             status,
                                             items = [],
                                             date,
                                             onSelect,
                                             animate = false,
                                             onIntroEnd,
                                         }) {
    const { isSaved, toggle } = useSavedSpots();
    const viewRef = useRef(null);
    const touch = useRef(null);
    const suppressClick = useRef(false);
    useOwnTouchMove(viewRef, "x");

    const [index, setIndex] = useState(0);
    const [dragX, setDragX] = useState(0);
    const [dragging, setDragging] = useState(false);

    // The nearest spot is the first card, at the left edge: start over whenever the list changes (a new filter).
    const listKey = items.map(({ spot }) => spot.id).join(",");
    const [seenListKey, setSeenListKey] = useState(listKey);
    if (seenListKey !== listKey) {
        setSeenListKey(listKey);
        setIndex(0);
    }
    const last = Math.max(items.length - 1, 0);
    const current = Math.min(index, last);

    const loading =
        status === "loading" ||
        status === "locating";

    const locationMessage = status === "denied"
        ? strings.map.locationDenied
        : status === "unavailable"
            ? strings.map.locationUnavailable
            : null;

    // We move the row ourselves instead of using native scrolling: one swipe changes the card by at most one,
    // however far or fast the finger goes (scroll-snap cannot promise that).
    const handlePointerDown = (event) => {
        suppressClick.current = false;
        if (items.length < 2 || !event.isPrimary) return;
        touch.current = { id: event.pointerId, x: event.clientX, time: event.timeStamp, moved: false };
    };

    const handlePointerMove = (event) => {
        const start = touch.current;
        if (!start || start.id !== event.pointerId) return;

        const dx = event.clientX - start.x;
        if (!start.moved) {
            if (Math.abs(dx) < TAP_SLOP) return;
            start.moved = true;
            event.currentTarget.setPointerCapture(event.pointerId);
            setDragging(true);
        }

        // Past the first or last card the row resists, so it is clear there is nothing more.
        const atEdge = (current === 0 && dx > 0) || (current === last && dx < 0);
        setDragX(atEdge ? dx * 0.3 : dx);
    };

    const endDrag = (event) => {
        const start = touch.current;
        if (!start || start.id !== event.pointerId) return;
        touch.current = null;
        if (!start.moved) return;

        const dx = event.clientX - start.x;
        const speed = dx / Math.max(1, event.timeStamp - start.time);
        const step = viewRef.current.clientWidth - 28;
        const forward = dx < -SWIPE_RATIO * step || speed < -FLICK_SPEED;
        const backward = dx > SWIPE_RATIO * step || speed > FLICK_SPEED;

        // Always at most one card: the result is the current card plus or minus one.
        if (forward) setIndex(Math.min(current + 1, last));
        else if (backward) setIndex(Math.max(current - 1, 0));

        setDragX(0);
        setDragging(false);
        // The click that follows a drag must not open the spot.
        suppressClick.current = true;
    };

    const handleClickCapture = (event) => {
        if (!suppressClick.current) return;
        suppressClick.current = false;
        event.preventDefault();
        event.stopPropagation();
    };

    return (
        <div
            ref={viewRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onClickCapture={handleClickCapture}
            // Only the row's own entrance counts, not an animation that bubbles up from a child.
            onAnimationEnd={(event) => event.target === event.currentTarget && onIntroEnd?.()}
            className={"pointer-events-auto touch-pan-y overflow-x-clip" + (animate ? " motion-safe:animate-row-in" : "")}
        >
            <ul
                aria-label={strings.map.recommended}
                aria-busy={loading}
                // The one inline style: Tailwind cannot express a value that changes while the finger moves.
                style={{ transform: "translateX(calc(" + -current + " * " + stepOffset + " + " + dragX + "px))" }}
                className={"flex gap-2 px-4.5 " + (dragging ? "" : "motion-safe:transition-transform motion-safe:duration-200")}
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

                                {/* "voľné do" is the end of the spot's window on the chosen day; on a day without a window only the distance shows. The distance is from the user, so it is missing while the user position is unknown. */}
                                <span className="text-body-sm text-ink-soft">
                                    {[
                                        distance !== null && formatDistance(distance),
                                        freeText(windowOn(spot, date)),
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
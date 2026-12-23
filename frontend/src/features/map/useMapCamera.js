import { useEffect, useRef } from "react";

import { isPosition } from "./mapPosition";

const FOCUS_ZOOM = 15;
const MOVE_DURATION = 450;

export default function useMapCamera({
                                         instance,
                                         mapRef,
                                         mode,
                                         targetPosition,
                                         focusKey,
                                         userPosition,
                                     }) {
    const initialCenterRef = useRef(null);
    const previousFocusRef = useRef(null);

    const targetLng = isPosition(targetPosition)
        ? targetPosition[0]
        : null;

    const targetLat = isPosition(targetPosition)
        ? targetPosition[1]
        : null;

    const userLng = isPosition(userPosition)
        ? userPosition[0]
        : null;

    const userLat = isPosition(userPosition)
        ? userPosition[1]
        : null;

    useEffect(() => {
        if (!instance || instance !== mapRef.current) return;

        const onMoveStart = (event) => {
            if (event.originalEvent) {
                initialCenterRef.current = instance;
            }
        };

        instance.on("movestart", onMoveStart);

        return () => {
            instance.off("movestart", onMoveStart);
        };
    }, [instance, mapRef]);

    useEffect(() => {
        if (!instance || instance !== mapRef.current) return;

        if (targetLng === null || targetLat === null) {
            previousFocusRef.current = null;
            return;
        }

        // Explicit focus takes priority over automatic centering.
        initialCenterRef.current = instance;

        const previous = previousFocusRef.current;

        const enteringBooked = mode === "booked" && (
            previous?.map !== instance ||
            previous?.mode !== "booked"
        );

        const requestedZoom = mode === "booked"
            ? instance.getZoom() + (enteringBooked ? 1 : 0)
            : FOCUS_ZOOM;

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
        ).matches;

        instance.easeTo({
            center: [targetLng, targetLat],
            zoom: Math.max(
                instance.getMinZoom(),
                Math.min(instance.getMaxZoom(), requestedZoom),
            ),
            duration: reducedMotion ? 0 : MOVE_DURATION,
        });

        previousFocusRef.current = {
            map: instance,
            mode,
        };

        return () => {
            if (instance === mapRef.current) {
                instance.stop();
            }
        };
    }, [
        instance,
        mapRef,
        mode,
        targetLng,
        targetLat,
        focusKey,
    ]);

    useEffect(() => {
        if (
            !instance ||
            instance !== mapRef.current ||
            initialCenterRef.current === instance ||
            mode === "booked" ||
            targetLng !== null ||
            userLng === null ||
            userLat === null
        ) {
            return;
        }

        initialCenterRef.current = instance;

        instance.jumpTo({
            center: [userLng, userLat],
            zoom: Math.max(
                instance.getMinZoom(),
                Math.min(instance.getMaxZoom(), FOCUS_ZOOM),
            ),
        });
    }, [
        instance,
        mapRef,
        mode,
        targetLng,
        userLng,
        userLat,
    ]);
}
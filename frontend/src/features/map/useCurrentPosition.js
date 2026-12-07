import { useEffect, useState } from "react";

import { isPosition } from "./mapPosition";

// Auto-detects the position once. status: locating | ready | denied | unavailable
export default function useCurrentPosition(enabled = true) {
    const [position, setPosition] = useState(null);
    const [failure, setFailure] = useState(null);

    useEffect(() => {
        if (
            !enabled ||
            position ||
            !window.isSecureContext ||
            !navigator.geolocation
        ) {
            return;
        }

        let active = true;

        navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
                if (!active) return;

                const nextPosition = [
                    coords.longitude,
                    coords.latitude,
                ];

                if (isPosition(nextPosition)) {
                    setPosition(nextPosition);
                    setFailure(null);
                }
            },
            (error) => {
                if (!active) return;

                setFailure(
                    error.code === error.PERMISSION_DENIED
                        ? "denied"
                        : "unavailable",
                );
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0,
            },
        );

        return () => {
            active = false;
        };
    }, [enabled, position]);

    const supported = window.isSecureContext && Boolean(navigator.geolocation);
    const status = position
        ? "ready"
        : !supported
            ? "unavailable"
            : failure ?? "locating";

    return { position, status };
}

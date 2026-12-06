import { useEffect, useState } from "react";

import { isPosition } from "./mapPosition";

export default function useCurrentPosition(enabled = true) {
    const [position, setPosition] = useState(null);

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
                }
            },
            () => {
                // Keep the default center if location is unavailable.
                // The existing location button allows another attempt.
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

    return position;
}
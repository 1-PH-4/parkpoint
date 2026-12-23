import { useEffect, useRef, useState } from "react";

import useCurrentPosition from "./useCurrentPosition";
import { refreshPosition } from "./locationStore";

export default function useGeolocation() {
    const current = useCurrentPosition();

    const [status, setStatus] = useState("idle");
    const [hasLocated, setHasLocated] = useState(false);

    const requestRef = useRef(0);

    useEffect(() => {
        return () => {
            requestRef.current += 1;
        };
    }, []);

    const locate = async (onSuccess) => {
        const requestId = ++requestRef.current;

        setStatus("locating");

        const result = await refreshPosition();

        if (requestId !== requestRef.current) {
            return;
        }

        if (result.status === "ready" && result.position) {
            setHasLocated(true);
            setStatus("ready");

            if (!document.hidden) {
                onSuccess?.(result.position);
            }

            return;
        }

        setStatus(
            result.status === "denied"
                ? "denied"
                : "unavailable",
        );
    };

    return {
        status,
        position: hasLocated ? current.position : null,
        locate,
    };
}
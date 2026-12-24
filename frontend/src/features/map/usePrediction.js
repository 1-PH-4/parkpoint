import { useCallback, useEffect, useState } from "react";

import { getPrediction } from "../../api/prediction";

// The prediction for `at`, loaded only while the layer is on. While another time loads, the last one stays visible.
export default function usePrediction(enabled, at, online) {
    const [prediction, setPrediction] = useState(null);
    const [status, setStatus] = useState("idle");
    const [attempt, setAttempt] = useState(0);

    const retry = useCallback(() => setAttempt((value) => value + 1), []);

    useEffect(() => {
        if (!enabled || !online) return;

        const controller = new AbortController();
        setStatus("loading");

        getPrediction(at, controller.signal)
            .then((data) => {
                if (controller.signal.aborted) return;

                setPrediction(data);
                setStatus(data.cells.length ? "ready" : "empty");
            })
            .catch(() => {
                if (controller.signal.aborted) return;

                setPrediction(null); // never show colours of another time as if they were right
                setStatus("error");
            });

        return () => controller.abort();
    }, [enabled, at, online, attempt]);

    return { prediction: enabled ? prediction : null, status: enabled ? status : "idle", retry };
}

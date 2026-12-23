import { useCallback, useEffect, useState } from "react";
import { getSpots, searchAddresses } from "../../api/map";

export function useOnline() {
    const [online, setOnline] = useState(() => navigator.onLine);

    useEffect(() => {
        const update = () => setOnline(navigator.onLine);

        window.addEventListener("online", update);
        window.addEventListener("offline", update);

        return () => {
            window.removeEventListener("online", update);
            window.removeEventListener("offline", update);
        };
    }, []);

    return online;
}

export function useSpots(online, searchPosition) {
    const [spots, setSpots] = useState([]);
    const [status, setStatus] = useState("loading");
    const [attempt, setAttempt] = useState(0);

    const retry = useCallback(() => {
        setAttempt((value) => value + 1);
    }, []);

    useEffect(() => {
        if (!online) return;

        const controller = new AbortController();
        setStatus("loading");

        getSpots(controller.signal, searchPosition)
            .then((data) => {
                if (controller.signal.aborted) return;

                setSpots(data);
                setStatus(data.length ? "ready" : "empty");
            })
            .catch(() => {
                if (!controller.signal.aborted) {
                    setStatus("error");
                }
            });

        return () => controller.abort();
    }, [online, attempt, searchPosition]);

    return {
        spots,
        status: online ? status : "offline",
        retry,
    };
}

export function useAddressSearch(query, selectedPlace, online) {
    const [attempt, setAttempt] = useState(0);
    const [state, setState] = useState({
        query: "",
        results: [],
        status: "idle",
    });

    const retry = useCallback(() => {
        setAttempt((value) => value + 1);
    }, []);

    const trimmedQuery = query.trim();
    const enabled = online && !selectedPlace && trimmedQuery.length >= 3;

    useEffect(() => {
        if (!enabled) return;

        const controller = new AbortController();

        setState({
            query: trimmedQuery,
            results: [],
            status: "loading",
        });

        const timeout = setTimeout(async () => {
            try {
                const results = await searchAddresses(
                    trimmedQuery,
                    controller.signal,
                );

                if (controller.signal.aborted) return;

                setState({
                    query: trimmedQuery,
                    results,
                    status: results.length ? "ready" : "empty",
                });
            } catch (error) {
                if (controller.signal.aborted) return;

                setState({
                    query: trimmedQuery,
                    results: [],
                    status: error.code === "SEARCH_UNAVAILABLE"
                        ? "unavailable"
                        : "error",
                });
            }
        }, 400);

        return () => {
            clearTimeout(timeout);
            controller.abort();
        };
    }, [trimmedQuery, enabled, attempt]);

    if (!enabled) {
        return { results: [], status: "idle", retry };
    }

    // Never show suggestions from an older query.
    if (state.query !== trimmedQuery) {
        return { results: [], status: "loading", retry };
    }

    return { ...state, retry };
}
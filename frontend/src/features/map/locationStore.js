import { isPosition } from "./mapPosition";

const REFRESH_INTERVAL = 20000;
const MAX_POSITION_AGE = 30000;

const INITIAL_STATE = {
    position: null,
    timestamp: 0,
    status: "locating",
};

const listeners = new Set();

let snapshot = INITIAL_STATE;
let pending = null;
let timer = null;

export const getLocationSnapshot = () => snapshot;

export const getServerLocationSnapshot = () => INITIAL_STATE;

function publish(next) {
    snapshot = next;
    listeners.forEach((listener) => listener());
}

function stopTimer() {
    if (timer !== null) {
        clearInterval(timer);
    }

    timer = null;
}

function startTimer() {
    if (
        timer !== null ||
        listeners.size === 0 ||
        document.hidden ||
        snapshot.status === "denied"
    ) {
        return;
    }

    timer = setInterval(() => {
        void refreshPosition(true);
    }, REFRESH_INTERVAL);
}

export function refreshPosition(force = false) {
    if (document.hidden) {
        return Promise.resolve(snapshot);
    }

    if (
        !force &&
        snapshot.status === "ready" &&
        snapshot.position &&
        Date.now() - snapshot.timestamp <= MAX_POSITION_AGE
    ) {
        return Promise.resolve(snapshot);
    }

    if (pending) {
        return pending;
    }

    if (!window.isSecureContext || !navigator.geolocation) {
        publish({
            position: null,
            timestamp: 0,
            status: "unavailable",
        });

        stopTimer();

        return Promise.resolve(snapshot);
    }

    pending = new Promise((resolve) => {
        const finish = (next) => {
            pending = null;
            publish(next);

            if (next.status === "denied") {
                stopTimer();
            } else {
                startTimer();
            }

            resolve(next);
        };

        navigator.geolocation.getCurrentPosition(
            ({ coords, timestamp }) => {
                const position = [
                    coords.longitude,
                    coords.latitude,
                ];

                if (!isPosition(position)) {
                    finish({
                        ...snapshot,
                        status: "unavailable",
                    });

                    return;
                }

                finish({
                    position,
                    timestamp,
                    status: "ready",
                });
            },
            (error) => {
                finish(
                    error.code === error.PERMISSION_DENIED
                        ? {
                            position: null,
                            timestamp: 0,
                            status: "denied",
                        }
                        : {
                            ...snapshot,
                            status: "unavailable",
                        },
                );
            },
            {
                enableHighAccuracy: false,
                maximumAge: 0,
                timeout: 10000,
            },
        );
    });

    return pending;
}

function handleVisibility() {
    stopTimer();

    if (document.hidden || snapshot.status === "denied") {
        return;
    }

    startTimer();
    void refreshPosition(true);
}

export function subscribeLocation(listener) {
    listeners.add(listener);

    if (listeners.size === 1) {
        document.addEventListener(
            "visibilitychange",
            handleVisibility,
        );

        if (!document.hidden && snapshot.status !== "denied") {
            startTimer();
            void refreshPosition();
        }
    }

    return () => {
        listeners.delete(listener);

        if (listeners.size === 0) {
            stopTimer();

            document.removeEventListener(
                "visibilitychange",
                handleVisibility,
            );
        }
    };
}
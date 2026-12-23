import { useSyncExternalStore } from "react";

import {
    getLocationSnapshot,
    getServerLocationSnapshot,
    subscribeLocation,
} from "./locationStore";

const subscribeDisabled = () => () => {};

export default function useCurrentPosition(enabled = true) {
    return useSyncExternalStore(
        enabled ? subscribeLocation : subscribeDisabled,
        getLocationSnapshot,
        getServerLocationSnapshot,
    );
}
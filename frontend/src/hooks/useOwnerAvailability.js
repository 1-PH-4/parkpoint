import { useSyncExternalStore } from "react";

import { getAvailability, subscribeAvailability } from "../api/ownerAvailability";

// The calendar of one spot: { weekly_windows, one_off_windows, blocked_dates }. The same object until a change, so screens can compare it.
export default function useOwnerAvailability(spotId){
    return useSyncExternalStore(subscribeAvailability,()=>getAvailability(spotId))
}

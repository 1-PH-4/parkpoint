import { useSyncExternalStore } from "react";

import { getEffectiveAvailability, subscribeAvailability } from "../api/ownerAvailability";

// The calendar of one spot: { weekly_windows, one_off_windows, blocked_dates }. The same object until a change, so screens can compare it.
// While the owner has an unsaved weekly schedule open (a draft), it is the calendar as it will be after that save.
export default function useOwnerAvailability(spotId){
    return useSyncExternalStore(subscribeAvailability,()=>getEffectiveAvailability(spotId))
}

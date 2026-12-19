import { useSyncExternalStore } from "react";

import { getSchedule, subscribeSchedule } from "../api/ownerSchedule";

// The saved weekly schedule of one spot: { mon..sun: {enabled, from, to} }. Edit screens copy it into a draft.
export default function useOwnerSchedule(spotId){
    return useSyncExternalStore(subscribeSchedule,()=>getSchedule(spotId))
}

import { useSyncExternalStore } from "react";

import { getOwnerSpot, subscribeOwnerSpots } from "../api/ownerSpots";

// One of the owner's spots by id (a route parameter, so a string), or undefined when it does not exist (or was deleted).
// It re-renders when that spot changes, so a price saved on another screen shows here at once.
export default function useOwnerSpot(id){
    return useSyncExternalStore(subscribeOwnerSpots,()=>getOwnerSpot(id),()=>getOwnerSpot(id))
}

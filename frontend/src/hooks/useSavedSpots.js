import { useSyncExternalStore } from "react";

import { getSavedIds, subscribeSaved, toggleSaved } from "../api/savedSpots";

// The saved spots as a list of ids, shared by every screen that uses it: when one screen toggles, all of them update.
// useSyncExternalStore is React's tool for reading data that lives outside React (here: the mock store).
export default function useSavedSpots(){
    const ids=useSyncExternalStore(subscribeSaved,getSavedIds,getSavedIds) // the third one is for rendering to a string (tests)
    return{ids,isSaved:(id)=>ids.includes(id),toggle:toggleSaved}
}

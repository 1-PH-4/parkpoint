import { useSyncExternalStore } from "react";

import { getSpotDraft, subscribeSpotDraft } from "../api/ownerSpotDraft";

// The draft of the add-a-spot wizard. Every step reads and writes the same one, so going back shows what was entered.
export default function useSpotDraft(){
    return useSyncExternalStore(subscribeSpotDraft,getSpotDraft)
}

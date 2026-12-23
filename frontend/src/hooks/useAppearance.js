import { useSyncExternalStore } from "react";

import { getAppearance, subscribeAppearance } from "../api/appearance";

export default function useAppearance(){
    return useSyncExternalStore(subscribeAppearance,getAppearance)
}

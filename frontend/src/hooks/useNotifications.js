import { useSyncExternalStore } from "react";

import { getNotifications, subscribeNotifications } from "../api/notifications";
import useMode from "./useMode";

// The notifications of the current mode, from the store (so a read mark shows on every screen at once, the bell included).
export default function useNotifications(){
    const mode=useMode().owner?"owner":"customer"
    return useSyncExternalStore(subscribeNotifications,()=>getNotifications(mode))
}

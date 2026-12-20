import { useSyncExternalStore } from "react";

import { getProfile, subscribeProfile } from "../api/profile";

// The profile (name, e-mail, phone, photo). Every screen reads the same store, so a change shows everywhere at once.
export default function useProfile(){
    return useSyncExternalStore(subscribeProfile,getProfile)
}

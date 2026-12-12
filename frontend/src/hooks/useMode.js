import { useLocation } from "react-router-dom";

// The mode comes from the URL, not from a store: everything under /owner is owner mode.
// `prefix` is put in front of a path to stay in the same mode, e.g. prefix+"/profile/edit".
export default function useMode(){
    const {pathname}=useLocation()
    const owner=pathname==="/owner"||pathname.startsWith("/owner/")
    return {owner,prefix:owner?"/owner":""}
}

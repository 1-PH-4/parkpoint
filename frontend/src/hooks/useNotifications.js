import { mockCustomerNotifications, mockOwnerNotifications } from "../api/mock/notifications";
import useMode from "./useMode";

// The notifications of the current mode.
// shortcut: reads the mock directly because no screen shows a loading state yet; becomes an api call with the backend.
export default function useNotifications(){
    const {owner}=useMode()
    return owner?mockOwnerNotifications:mockCustomerNotifications
}

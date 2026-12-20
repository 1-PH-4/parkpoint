import { mockCustomerNotifications, mockNotificationsMode, mockOwnerNotifications } from "./mock/notifications";

// The notifications of both modes. The read state is kept here, so the list, the bell and every other screen agree.
// shortcut: in memory and mock only, lost on reload; becomes GET /api/notifications and PATCH ...{is_read} with the backend.
// Same pattern as the other stores: a module variable, a set of listeners, a NEW array on every change.
// The mode is "customer" or "owner": each has its own list, and "mark all" touches only the list of the mode it is pressed in.
let lists={
    customer:mockNotificationsMode==="empty"?[]:mockCustomerNotifications,
    owner:mockNotificationsMode==="empty"?[]:mockOwnerNotifications,
}
const listeners=new Set()
const emit=()=>listeners.forEach((listener)=>listener())

export const getNotifications=(mode)=>lists[mode]

export function subscribeNotifications(listener){
    listeners.add(listener)
    return()=>listeners.delete(listener)
}

export function markNotificationRead(mode,id){
    if(lists[mode].every((n)=>n.id!==id||n.is_read)) return
    lists={...lists,[mode]:lists[mode].map((n)=>n.id===id?{...n,is_read:true}:n)}
    emit()
}

export function markAllNotificationsRead(mode){
    if(lists[mode].every((n)=>n.is_read)) return
    lists={...lists,[mode]:lists[mode].map((n)=>({...n,is_read:true}))}
    emit()
}

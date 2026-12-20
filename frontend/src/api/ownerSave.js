import { mockOwnerSaveMode } from "./mock/ownerSpots";

// Every save of an owner edit (spot, schedule) goes through here, so the screens see what a real request would give them:
// a short wait, and an error when mockOwnerSaveMode is "failed" (the same dev-flag idea as mockPaymentMode).
// shortcut: no network, becomes the real PUT request with the backend.
export async function simulateSave(){
    await new Promise((resolve)=>setTimeout(resolve,300))
    if(mockOwnerSaveMode==="failed") throw Object.assign(new Error("Save failed"),{code:"save_failed"})
}

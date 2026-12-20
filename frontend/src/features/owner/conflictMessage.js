import { AvailabilityConflict } from "../../api/ownerAvailability";
import { strings } from "../../lib/strings";

// The Slovak text for a refused availability change, or null when the error is something else (a failed save, a bug).
// The backend sends English text in `detail`; it is never shown, only the `reason` picks the string.
// A block or a removal over a confirmed reservation is the one string of section 5 (calendarScreen.reservedRefused).
export function conflictMessage(error){
    if(!(error instanceof AvailabilityConflict)) return null
    if(error.reason==="window_reserved"||error.reason==="one_off_reserved") return strings.owner.calendarScreen.reservedRefused
    return strings.owner.conflicts[error.reason]??null
}

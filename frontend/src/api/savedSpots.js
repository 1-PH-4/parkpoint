// The spots the customer saved (the bookmark). One shared list for the bookmark on 2a and the Uložené tab.
// shortcut: in memory and mock only, lost on reload; becomes GET/PUT /api/saved-spots with the backend.
let ids = [3, 7];
const listeners = new Set();

export const getSavedIds = () => ids;

export function subscribeSaved(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

// A new array on every change, so React sees that the list changed.
export function toggleSaved(id) {
    ids = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
    listeners.forEach((listener) => listener());
}

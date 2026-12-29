import { mockSpots } from "./mock/spots";

// Single public spots by id, for the spot detail, the booking flow and the Uložené tab. Screens never read api/mock/ themselves.
// shortcut: a synchronous lookup in the mock list; becomes GET /api/spots/{id} once that endpoint is agreed with the backend
// (the screens will then need a loading state).
export const findSpot = (id) => mockSpots.find((spot) => String(spot.id) === String(id)) ?? null;

// The same lookup as a request, for screens that show loading and error. null: the spot no longer exists.
export const getSpot = async (id) => findSpot(id);

export const findSpots = (ids) => ids.map(findSpot).filter(Boolean);

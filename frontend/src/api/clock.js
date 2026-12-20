import { MOCK_NOW } from "./mock/now";

// The app's one "now", for every screen outside api/. Screens import it from here, never from api/mock/.
// shortcut: the prototype's fixed demo time; becomes the real time when the mock data goes.
export const APP_NOW = MOCK_NOW;

// The chosen appearance: "light", "dark" or "system". Same store pattern as profile.js.
// shortcut: in memory only, lost on reload; the app stays light for every choice. A dark theme will be applied here,
// in setAppearance (and once at start), by marking the root element for the tokens in index.css.
let appearance="system"
const listeners=new Set()

export const getAppearance=()=>appearance

export function subscribeAppearance(listener){
    listeners.add(listener)
    return()=>listeners.delete(listener)
}

export function setAppearance(value){
    appearance=value
    listeners.forEach((listener)=>listener())
}

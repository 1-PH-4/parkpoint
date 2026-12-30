// The chosen appearance: "light", "dark" or "system", stored on the device. Same store pattern as profile.js.
// The inline script in index.html repeats the key and the rules before the first paint: change both together.
const KEY="parkpoint.appearance"
const CHOICES=["light","dark","system"]
const HEADER={light:"#ffffff",dark:"#1e1e1e"} // theme-color: `surface`, the colour of the header
const listeners=new Set()
// Missing under `node --test`, so both `window` here and `document` below are optional.
const phoneDark=globalThis.window?.matchMedia("(prefers-color-scheme: dark)")

// Storage can be blocked (private mode, site settings): even reading `localStorage` throws then.
function read(){
    try{
        const value=localStorage.getItem(KEY)
        return CHOICES.includes(value)?value:"system"
    }catch{
        return "system"
    }
}

let appearance=read()

// Marks the root element (the tokens in index.css follow it), then tells the listeners, so they read the new values.
function apply(){
    const root=globalThis.document?.documentElement
    if(root){
        const theme=appearance==="system"?(phoneDark?.matches?"dark":"light"):appearance
        root.classList.add("theme-switching")
        root.dataset.theme=theme
        void root.offsetHeight // makes the browser apply the colours while transitions are still off
        root.classList.remove("theme-switching")
        document.querySelector('meta[name="theme-color"]')?.setAttribute("content",HEADER[theme])
    }
    listeners.forEach((listener)=>listener())
}

apply()
phoneDark?.addEventListener("change",apply)

export const getAppearance=()=>appearance

export function subscribeAppearance(listener){
    listeners.add(listener)
    return()=>listeners.delete(listener)
}

export function setAppearance(value){
    appearance=value
    try{
        localStorage.setItem(KEY,value)
    }catch{
        // Blocked storage: the choice holds until the app is closed.
    }
    apply()
}

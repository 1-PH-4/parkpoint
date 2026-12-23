import { useEffect, useRef, useState } from "react"

// Input types that do not open the on-screen keyboard.
const NO_KEYBOARD=["button","checkbox","radio","range","file","submit","reset","image","color"]
const MIN_KEYBOARD_PX=100  // a smaller difference is the address bar, not a keyboard
const REFOCUS_MS=100  // moving focus from one field to another fires focusout first; wait so the flag does not flicker

const isTextField=(element)=>{
    if(!element) return false
    if(element.tagName==="TEXTAREA") return true
    return element.tagName==="INPUT"&&!NO_KEYBOARD.includes(element.type)
}

// Module level, not inside the hook: a new AppLayout (Prihlásenie -> Mapa, with the keyboard still closing) must not measure again.
let full=window.innerHeight  // the height of the screen without a keyboard
let width=window.innerWidth
let keyboardUp=false  // from the resize that shows the keyboard until the height is back, so a closing keyboard is never measured

// Returns the height of the keyboard in px (0 = none). The only place that writes `full`.
// With `interactive-widget=resizes-content` (index.html) Android shrinks the window; iOS shrinks only the visual viewport.
function measure(){
    const field=document.activeElement
    if(window.innerWidth!==width){  // the phone was rotated, the old full height means nothing
        width=window.innerWidth
        if(keyboardUp&&isTextField(field)) field.blur()  // closing the keyboard then gives the true full height
        keyboardUp=false
        full=window.innerHeight
        return 0
    }
    const height=full-window.visualViewport.height
    if(height<=MIN_KEYBOARD_PX) keyboardUp=false
    else if(isTextField(field)) keyboardUp=true
    if(keyboardUp) return height
    if(!isTextField(field)) full=window.innerHeight
    return 0
}

// `keyboardOpen` is true while the on-screen keyboard is (about to be) open. A focused text field is the signal, because it fires at
// once; the height of the keyboard is known only later. `screenHeight` is the height without the keyboard: AppLayout keeps it,
// so the keyboard only cuts off the bottom of the app. Used once, by AppLayout.
// The Android back button closes the keyboard but leaves focus in the field, so then we blur the field ourselves.
// When Capacitor is added, its keyboardWillShow / keyboardWillHide events can set the same flag.
export default function useKeyboardOpen(){
    const [keyboardOpen,setOpen]=useState(()=>isTextField(document.activeElement))
    const [screenHeight,setScreenHeight]=useState(full)
    const timer=useRef(null)

    useEffect(()=>{
        const onFocusIn=(event)=>{
            if(!isTextField(event.target)) return
            clearTimeout(timer.current)
            setOpen(true)
        }
        const onFocusOut=()=>{
            clearTimeout(timer.current)
            timer.current=setTimeout(()=>setOpen(isTextField(document.activeElement)),REFOCUS_MS)
        }
        document.addEventListener("focusin",onFocusIn)
        document.addEventListener("focusout",onFocusOut)
        return()=>{
            clearTimeout(timer.current)
            document.removeEventListener("focusin",onFocusIn)
            document.removeEventListener("focusout",onFocusOut)
        }
    },[])

    // The one source of the keyboard height: it writes the CSS variable --keyboard-height, which the `pb-keyboard` utility reads.
    useEffect(()=>{
        const viewport=window.visualViewport
        let last=0
        const update=()=>{
            const height=measure()
            setScreenHeight(full)
            // iOS may pan the page up by itself; that part is no longer covered.
            document.documentElement.style.setProperty("--keyboard-height",Math.max(0,height-viewport.offsetTop)+"px")
            if(height===last) return
            last=height
            const field=document.activeElement
            if(!isTextField(field)) return
            // Closed while the field still has focus = the Android back button. Open = bring the field (with its label) above the keyboard.
            if(height===0) field.blur()
            else (field.closest("label")??field).scrollIntoView({block:"nearest"})
        }
        update()
        viewport.addEventListener("resize",update)
        viewport.addEventListener("scroll",update)
        return()=>{
            viewport.removeEventListener("resize",update)
            viewport.removeEventListener("scroll",update)
        }
    },[])

    return {keyboardOpen,screenHeight}
}

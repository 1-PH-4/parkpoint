import { useEffect, useRef, useState } from "react"

// Input types that do not open the on-screen keyboard.
const NO_KEYBOARD=["button","checkbox","radio","range","file","submit","reset","image","color"]
const SHRINK_PX=100   // the visible area is this much smaller than the screen = the keyboard is showing
const REFOCUS_MS=100  // moving focus from one field to another fires focusout first; wait so the flag does not flicker

const isTextField=(element)=>{
    if(!element) return false
    if(element.tagName==="TEXTAREA") return true
    return element.tagName==="INPUT"&&!NO_KEYBOARD.includes(element.type)
}

// True while the on-screen keyboard is (about to be) open. A focused text field is the signal, because it fires at once and works
// in every browser; browsers differ in whether they shrink the layout, so the screen size cannot be trusted for this.
// The Android back button closes the keyboard but leaves focus in the field, so then we blur the field ourselves.
// When Capacitor is added, its keyboardWillShow / keyboardWillHide events can set the same flag.
export default function useKeyboardOpen(){
    const [open,setOpen]=useState(()=>isTextField(document.activeElement))
    const timer=useRef(null)
    const full=useRef(window.visualViewport?.height??0)
    const shrunk=useRef(false)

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

    useEffect(()=>{
        const viewport=window.visualViewport
        if(!viewport) return
        // The visible height while no field has focus is "full"; the address bar is already part of that number.
        const onResize=()=>{
            if(!open){
                full.current=viewport.height
                shrunk.current=false
            }else if(full.current-viewport.height>SHRINK_PX){
                shrunk.current=true
            }else if(shrunk.current){
                // Was shrunk, now full again, but the field still has focus: the keyboard was closed without a blur.
                document.activeElement?.blur()
            }
        }
        onResize()
        viewport.addEventListener("resize",onResize)
        return()=>viewport.removeEventListener("resize",onResize)
    },[open])

    return open
}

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

// True while the on-screen keyboard is (about to be) open. A focused text field is the signal, because it fires at once and works
// in every browser; the height of the keyboard is known only later.
// The Android back button closes the keyboard but leaves focus in the field, so then we blur the field ourselves.
// When Capacitor is added, its keyboardWillShow / keyboardWillHide events can set the same flag.
export default function useKeyboardOpen(){
    const [open,setOpen]=useState(()=>isTextField(document.activeElement))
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
        const keyboard=navigator.virtualKeyboard
        const viewport=window.visualViewport
        if(!keyboard&&!viewport) return
        // The keyboard slides over the page: Chrome neither resizes nor pans anything, it only reports the size of the keyboard.
        if(keyboard) keyboard.overlaysContent=true

        let full=window.innerHeight  // the screen without a keyboard, measured while no field has focus
        let last=0
        const measure=()=>{
            if(keyboard) return keyboard.boundingRect.height
            if(!isTextField(document.activeElement)){
                full=window.innerHeight
                return 0
            }
            const height=full-viewport.height
            return height>MIN_KEYBOARD_PX?height:0
        }
        const update=()=>{
            const height=measure()
            // Without the API the browser may pan the page up by itself; that part is no longer covered.
            const covered=keyboard?height:Math.max(0,height-viewport.offsetTop)
            document.documentElement.style.setProperty("--keyboard-height",covered+"px")
            if(height===last) return
            last=height
            const field=document.activeElement
            if(!isTextField(field)) return
            // Closed while the field still has focus = the Android back button. Open = bring the field (with its label) above the keyboard.
            if(height===0) field.blur()
            else (field.closest("label")??field).scrollIntoView({block:"nearest"})
        }
        update()
        keyboard?.addEventListener("geometrychange",update)
        if(!keyboard){
            viewport.addEventListener("resize",update)
            viewport.addEventListener("scroll",update)
        }
        return()=>{
            keyboard?.removeEventListener("geometrychange",update)
            viewport?.removeEventListener("resize",update)
            viewport?.removeEventListener("scroll",update)
        }
    },[])

    return open
}

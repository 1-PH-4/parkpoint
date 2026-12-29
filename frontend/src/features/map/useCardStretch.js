const MAX_SHRINK=80 // the photo gives up at most this much: 220px down to 140px
const GAP=32 // the strip of map above a sheet (BottomSheet, pt-8), given up only after the photo

// How the spot card grows into the detail (hooks/useSheetMotion, `stretch`). The sheet is anchored at the bottom, so growing the
// part under the photo moves its top edge and leaves the bottom bar where it is. `p` is how far the top edge has risen, px.
// Everything is written straight to the elements: no React state while the finger moves.
export default function useCardStretch(areaRef){
    // `card` = the height of the card, `open` = how far up the detail is, `shrink` = what the photo gives up on a low screen.
    const measure=(dialog)=>{
        const area=areaRef.current
        const content=area.firstElementChild.offsetHeight
        const shrunk=parseFloat(dialog.style.getPropertyValue("--photo-shrink"))||0
        const card=Math.round(dialog.getBoundingClientRect().height-area.getBoundingClientRect().height+shrunk)
        const screen=dialog.parentElement.clientHeight
        const shrink=Math.min(MAX_SHRINK,Math.max(0,card+content-(screen-GAP)))
        const fits=card+content-shrink<=screen
        return{card,content,shrink,fits,open:fits?content-shrink:screen-card}
    }
    const set=(dialog,p)=>{
        const{shrink,open}=measure(dialog)
        // In step with the finger: the photo gets lower while the detail appears.
        const photo=shrink*Math.min(1,p/open)
        dialog.style.setProperty("--photo-shrink",photo+"px")
        areaRef.current.style.height=(p+photo)+"px"
    }
    // At rest in the detail the height follows the content again (the time line may wrap after a tap on a day).
    // A detail that does not fit even with the low photo scrolls, so that nothing is hidden.
    const rest=(dialog,open)=>{
        const area=areaRef.current
        const scrolls=open&&!measure(dialog).fits
        if(open&&!scrolls) area.style.height="auto"
        area.toggleAttribute("data-scrolls",scrolls)
    }
    return{measure,set,rest}
}

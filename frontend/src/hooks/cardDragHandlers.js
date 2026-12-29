const SLOP=8 // a touch that moved less is still a tap or a sideways swipe

// Pointer handlers for dragging a sheet by its whole face (hooks/useSheetMotion). A finger becomes a drag only once it moves up
// or down, so taps reach the buttons and a sideways swipe reaches the photos. A moving sheet is caught at once.
// `pending` and `dragged` are refs; an element inside `[data-scrolls]` scrolls instead (a detail too tall for the screen).
export default function cardDragHandlers({pending,dragged,locked,moving,grab,move,up}){
    const release=(event)=>{
        pending.current=null
        up(event)
    }
    return{
        onPointerDown:(event)=>{
            dragged.current=false
            if(locked||event.button!==0||event.target.closest("[data-scrolls]")) return
            if(moving()){
                dragged.current=true
                return grab(event)
            }
            pending.current={id:event.pointerId,x:event.clientX,y:event.clientY,time:event.timeStamp}
        },
        onPointerMove:(event)=>{
            const start=pending.current
            if(start?.id!==event.pointerId) return move(event)
            const dx=Math.abs(event.clientX-start.x)
            const dy=Math.abs(event.clientY-start.y)
            if(!(event.buttons&1)) pending.current=null
            else if(Math.max(dx,dy)>=SLOP){
                pending.current=null
                if(dy<=dx) return
                dragged.current=true
                grab(event,{y:start.y,time:start.time})
            }
        },
        onPointerUp:release,
        onPointerCancel:release,
        // A touched child loses its own capture when the sheet takes over; that event bubbles up here and is not the end of the drag.
        onLostPointerCapture:(event)=>event.target===event.currentTarget&&release(event),
        // The click that ends a drag must not press a button. detail 0 is the keyboard, which never drags.
        onClickCapture:(event)=>{
            if(!dragged.current||event.detail===0) return
            event.preventDefault()
            event.stopPropagation()
        },
    }
}

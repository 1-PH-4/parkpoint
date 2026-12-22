// Math for the circular photo crop. `crop` is {zoom,x,y}: zoom 1 means the shorter side of the photo exactly fills the frame,
// x and y are how far the photo's center is moved from the frame's center, in screen pixels. `width` and `height` are the photo's.
export const MAX_ZOOM=4

const limit=(value,min,max)=>Math.min(max,Math.max(min,value))

// Screen pixels per photo pixel.
export const cropScale=(zoom,width,height,frame)=>frame/Math.min(width,height)*zoom

// Keeps the zoom in range and the frame fully covered by the photo.
export function clampCrop(crop,width,height,frame){
    const zoom=limit(crop.zoom,1,MAX_ZOOM)
    const scale=cropScale(zoom,width,height,frame)
    const maxX=(width*scale-frame)/2
    const maxY=(height*scale-frame)/2
    return {zoom,x:limit(crop.x,-maxX,maxX),y:limit(crop.y,-maxY,maxY)}
}

// The square of the photo (in photo pixels) that is inside the frame.
export function cropSquare(crop,width,height,frame){
    const scale=cropScale(crop.zoom,width,height,frame)
    const side=frame/scale
    return {sx:(width-side)/2-crop.x/scale,sy:(height-side)/2-crop.y/scale,side}
}

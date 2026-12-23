// Google Maps directions to a spot (a plain link, no key needed). Our positions are [longitude, latitude],
// Google wants "latitude,longitude". Open it in a new tab with rel="noopener noreferrer".
export function directionsUrl(position){
    return "https://www.google.com/maps/dir/?api=1&destination="+position[1]+","+position[0]+"&travelmode=driving"
}

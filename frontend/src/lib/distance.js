const EARTH_RADIUS=6371000

// Straight-line distance in metres between two [longitude, latitude] points (haversine formula).
export function distanceMeters(a,b){
    const toRad=(deg)=>deg*Math.PI/180
    const dLat=toRad(b[1]-a[1])
    const dLng=toRad(b[0]-a[0])
    const h=Math.sin(dLat/2)**2+Math.cos(toRad(a[1]))*Math.cos(toRad(b[1]))*Math.sin(dLng/2)**2
    return 2*EARTH_RADIUS*Math.asin(Math.sqrt(h))
}

// design.md, Distance and time: under 1 km in metres rounded to 10 m, from 1 km with a decimal comma.
export function formatDistance(meters){
    const rounded=Math.round(meters/10)*10
    if(rounded<1000) return rounded+" m"
    const km=(meters/1000).toLocaleString("sk-SK",{minimumFractionDigits:1,maximumFractionDigits:1})
    return km+" km"
}

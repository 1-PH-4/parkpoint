// The one description of which map layer has which colour. Setting up the base map writes it through `paint`, and a theme
// change replays it with the new colours, so the two cannot drift apart.
// A WeakMap is a dictionary keyed by an object (here the map); its entry disappears together with that map.
const painted=new WeakMap()

// `pick` is a function that chooses from the colours, e.g. (colors)=>colors.water.
export function paint(map,colors,layerId,property,pick){
    if(!painted.has(map)) painted.set(map,[])
    painted.get(map).push([layerId,property,pick])
    // MapLibre fades a new paint value in over 300 ms; a theme changes at once.
    map.setPaintProperty(layerId,property+"-transition",{duration:0})
    map.setPaintProperty(layerId,property,pick(colors))
}

export function repaint(map,colors){
    for(const [layerId,property,pick] of painted.get(map)??[]){
        map.setPaintProperty(layerId,property,pick(colors))
    }
}

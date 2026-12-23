// The ten card backgrounds (index.css, bg-card-*). Tailwind finds classes by reading the source as plain text,
// so every class is written out in full here and never built from the key.
export const CARD_GRADIENTS={
    indigo:"bg-card-indigo",
    teal:"bg-card-teal",
    forest:"bg-card-forest",
    burgundy:"bg-card-burgundy",
    ocean:"bg-card-ocean",
    plum:"bg-card-plum",
    slate:"bg-card-slate",
    umber:"bg-card-umber",
    emerald:"bg-card-emerald",
    magenta:"bg-card-magenta",
    // The two drawn payment cards of the mockup. They are never picked at random.
    "card-black":"bg-card-black",
    "card-charcoal":"bg-card-charcoal",
}

const KEYS=Object.keys(CARD_GRADIENTS).filter((key)=>!key.startsWith("card-"))

// Picks the colour of a new card: random, but one that no card in the list has yet, while any are left.
// The caller stores the key with the item, so the colour never changes on a re-render or a reload of the list.
// `usedKeys` is the list of keys the existing items already have.
export function pickCardGradient(usedKeys=[]){
    const free=KEYS.filter((key)=>!usedKeys.includes(key))
    const from=free.length?free:KEYS
    return from[Math.floor(Math.random()*from.length)]
}

// The class of a stored key; an unknown key (or none) falls back to the first colour.
export const cardGradientClass=(key)=>CARD_GRADIENTS[key]??CARD_GRADIENTS.indigo

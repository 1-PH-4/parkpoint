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

// The flat colour of a person without a photo: FNV-1a (32 bit) over the UTF-8 bytes of the normalised full name, into ten colours.
// Nothing is stored; the same name gives the same colour everywhere. Never reorder the list, or people change colour.
const AVATAR_COLORS=[
    "bg-card-indigo-from", // #3730A3
    "bg-card-teal-from", // #0F766E
    "bg-card-forest-from", // #166534
    "bg-card-burgundy-from", // #9F1239
    "bg-card-ocean-from", // #0369A1
    "bg-card-plum-from", // #7E22CE
    "bg-card-slate-from", // #475569
    "bg-card-umber-from", // #92400E
    "bg-card-emerald-from", // #047857
    "bg-card-magenta-from", // #A21CAF
]

export function avatarColorClass(fullName){
    let hash=0x811c9dc5
    const name=fullName.trim().replace(/\s+/g," ").normalize("NFC").toLowerCase()
    for(const byte of new TextEncoder().encode(name)) hash=Math.imul(hash^byte,0x01000193)>>>0
    return AVATAR_COLORS[hash%AVATAR_COLORS.length]
}

// The colour the server sends (a palette key, "ocean"); without a known one it is worked out from the name.
export const avatarColorByKey=(key,fullName)=>AVATAR_COLORS.find((name)=>name==="bg-card-"+key+"-from")??avatarColorClass(fullName)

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

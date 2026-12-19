// The shape of the dark ticket, shared by the customer's ticket (Rezervácie) and the owner's reservation detail.
export const RING=2*Math.PI*25 // circumference of the ring (radius 25), the length the arc is measured against

// A semicircular notch on one side, cut with a mask. Tailwind has no utility for it, so it is a style object (no colours:
// the mask only reads transparency). 11px is the notch radius, the extra half pixel softens the edge.
export const notch=(y)=>({
    maskImage:"radial-gradient(circle at 0 "+y+", transparent 11px, black 11.5px), radial-gradient(circle at 100% "+y+", transparent 11px, black 11.5px)",
    maskComposite:"intersect",
})

// The remaining time on a dark ticket: "1 h 49 min" with big numbers and small units. `text` is from lib/formatDate
// formatRemaining, where numbers and units take turns.
export default function Remaining({text}){
    const parts=text.split(" ")
    return(
        <p className="tnum text-num-ticket tracking-hero">
            {parts.map((part,i)=>i%2
                ?<span key={i} className="text-title-section tracking-normal">{"\u00a0"+part+(i<parts.length-1?"\u00a0":"")}</span>
                :part)}
        </p>
    )
}

// The settings switch of design.md (11h): 52 x 32, orange when on, grey when off, a white thumb. A tap toggles it.
// `label` is what a screen reader says (the switch has no visible text of its own).
export default function Switch({checked,onChange,label}){
    return(
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            onClick={()=>onChange(!checked)}
            className={"press relative h-8 w-13 flex-none rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink "+(checked?"bg-accent":"bg-border-strong")}
        >
            <span aria-hidden="true" className={"absolute top-0.75 size-6.5 rounded-full bg-surface "+(checked?"right-0.75 shadow-switch-on":"left-0.75 shadow-switch-thumb")}/>
        </button>
    )
}

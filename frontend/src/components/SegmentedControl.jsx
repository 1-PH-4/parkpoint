// Segmented control from design.md. options: [{value, label}]. Arrow keys move the selection.
export default function SegmentedControl({options,value,onChange,label}){
    const handleKeyDown=(event)=>{
        const step={ArrowRight:1,ArrowLeft:-1}[event.key]
        if(!step) return
        event.preventDefault()
        const current=options.findIndex((option)=>option.value===value)
        const next=(current+step+options.length)%options.length
        onChange(options[next].value)
        event.currentTarget.children[next].focus()
    }

    return(
        <div role="tablist" aria-label={label} onKeyDown={handleKeyDown} className="flex rounded-full bg-surface-sunken p-1">
            {options.map((option)=>{
                const selected=option.value===value
                return(
                    <button
                        key={option.value}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        tabIndex={selected?0:-1}
                        onClick={()=>onChange(option.value)}
                        className={"press min-h-touch flex-1 whitespace-nowrap rounded-full text-segment focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink "+(selected?"bg-accent text-on-accent":"text-ink-muted")}
                    >
                        {option.label}
                    </button>
                )
            })}
        </div>
    )
}

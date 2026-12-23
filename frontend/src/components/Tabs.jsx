import { useId } from "react";

// The three-tab switch of Rezervácie (design.md, Tabs): equal width, 44px high, a 3px orange underline under the selected one.
// tabs: [{value, label}]. Arrow keys, Home and End move the selection; only the selected tab is in the tab order (roving tabindex).
// Ids: tab = idPrefix+"-tab-"+value, and it points at the panel idPrefix+"-panel-"+value, which the screen draws with role="tabpanel".

export default function Tabs({tabs,value,onChange,label,idPrefix}){
    const fallback=useId()
    const prefix=idPrefix??fallback
    const handleKeyDown=(event)=>{
        const current=tabs.findIndex((tab)=>tab.value===value)
        const next={
            ArrowRight:(current+1)%tabs.length,
            ArrowLeft:(current-1+tabs.length)%tabs.length,
            Home:0,
            End:tabs.length-1,
        }[event.key]
        if(next===undefined) return
        event.preventDefault()
        onChange(tabs[next].value)
        event.currentTarget.children[next].focus()
    }

    return(
        <div role="tablist" aria-label={label} onKeyDown={handleKeyDown} className="grid grid-cols-3 border-b border-border">
            {tabs.map((tab)=>{
                const selected=tab.value===value
                return(
                    <button
                        key={tab.value}
                        type="button"
                        role="tab"
                        id={prefix+"-tab-"+tab.value}
                        aria-selected={selected}
                        aria-controls={prefix+"-panel-"+tab.value}
                        tabIndex={selected?0:-1}
                        onClick={()=>onChange(tab.value)}
                        className={"active:bg-surface-muted relative h-11 text-segment focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink "+(selected?"font-bold text-ink":"text-ink-soft")}
                    >
                        {tab.label}
                        {selected&&<span aria-hidden="true" className="absolute inset-x-6 -bottom-px h-0.75 rounded-t-xs bg-accent"/>}
                    </button>
                )
            })}
        </div>
    )
}

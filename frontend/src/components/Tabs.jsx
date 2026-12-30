import { useId } from "react";

// The three-tab switch of Rezervácie (design.md, Tabs): equal width, 44px high, one 3px orange underline that slides under the selected one.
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
        <div role="tablist" aria-label={label} onKeyDown={handleKeyDown} className="relative grid grid-cols-3 border-b border-border">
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
                        className={"active:bg-surface-active h-11 text-segment focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink "+(selected?"font-bold text-ink":"text-ink-soft")}
                    >
                        {tab.label}
                    </button>
                )
            })}
            {/* One line for all tabs, one column wide. It stays after the buttons, so that children[next] above is still a button. */}
            <span
                aria-hidden="true"
                // Inline: the place depends on the selected tab.
                style={{transform:"translateX("+tabs.findIndex((tab)=>tab.value===value)*100+"%)"}}
                className="pointer-events-none absolute -bottom-px left-0 w-1/3 px-6 motion-safe:transition-transform motion-safe:duration-250 motion-safe:ease-slide"
            >
                <span className="block h-0.75 rounded-t-xs bg-accent"/>
            </span>
        </div>
    )
}

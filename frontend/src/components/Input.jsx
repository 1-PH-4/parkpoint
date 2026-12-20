// Text field from design.md, with an optional label above and unit at the right.
// Focus draws a 2px edge: the border grows by 1px while the padding shrinks by 1px, so the content does not move.
export default function Input({label,ariaLabel,value,onChange,suffix,inputMode,placeholder,maxLength}){
    return(
        <label className="flex min-w-0 flex-col gap-2 text-label">
            {label}
            <span className="flex h-12 items-center rounded-md border border-border-control bg-surface p-px shadow-card focus-within:border-2 focus-within:border-border-selected focus-within:p-0">
                <input
                    type="text"
                    inputMode={inputMode}
                    aria-label={ariaLabel}
                    value={value}
                    placeholder={placeholder}
                    maxLength={maxLength}
                    onChange={(event)=>onChange(event.target.value)}
                    className="h-full min-w-0 flex-1 bg-transparent px-4 text-body text-ink outline-none placeholder:text-ink-placeholder"
                />
                {suffix&&<span className="pr-4 text-body-sm text-ink-muted">{suffix}</span>}
            </span>
        </label>
    )
}

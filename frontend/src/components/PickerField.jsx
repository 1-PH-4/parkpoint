// A button that looks like a field; while its picker window is open it takes the selected edge.
// The window (children) sits inside the same "relative" wrapper, so it is as wide as the field. `ref` is a normal prop in React 19.
// `disabled` keeps the field and its value in place, pale and without a shadow (design.md, Disabled); it takes no taps and no focus.
// `icon` (optional, a Fluent icon component) is drawn at the right, as in the owner's window sheets.
export default function PickerField({label,value,note,open,onClick,ref,icon:Icon,disabled=false,children}){
    const edge=open?"border-2 border-border-selected px-3.75":"border px-4 "+(disabled?"border-border":"border-border-control")
    const quiet=disabled?"text-ink-subtle":"text-ink-muted"
    return(
        <div className="flex min-w-0 flex-col gap-2">
            <span className={"text-label"+(disabled?" text-ink-subtle":"")}>{label}</span>
            <div className="relative">
                <button
                    ref={ref}
                    type="button"
                    disabled={disabled}
                    onClick={onClick}
                    aria-label={label+": "+value+(note?" "+note:"")}
                    aria-haspopup="dialog"
                    aria-expanded={open}
                    className={"press press-field flex h-12 w-full items-center rounded-md text-body focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink "+(disabled?"bg-surface-muted text-ink-subtle ":"bg-surface-raised shadow-card ")+edge}
                >
                    {value}
                    {note&&<span className={"ml-auto text-body-sm "+quiet}>{note}</span>}
                    {Icon&&<Icon fontSize={20} aria-hidden="true" className={"ml-auto "+quiet}/>}
                </button>
                {children}
            </div>
        </div>
    )
}

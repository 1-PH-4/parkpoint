// A button that looks like a field; while its picker window is open it takes the selected edge.
// The window (children) sits inside the same "relative" wrapper, so it is as wide as the field. `ref` is a normal prop in React 19.
// `icon` (optional, a Fluent icon component) is drawn at the right, as in the owner's window sheets.
export default function PickerField({label,value,note,open,onClick,ref,icon:Icon,children}){
    return(
        <div className="flex min-w-0 flex-col gap-2">
            <span className="text-label">{label}</span>
            <div className="relative">
                <button
                    ref={ref}
                    type="button"
                    onClick={onClick}
                    aria-label={label+": "+value+(note?" "+note:"")}
                    aria-haspopup="dialog"
                    aria-expanded={open}
                    className={"flex h-12 w-full items-center rounded-md bg-surface text-body shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink "+(open?"border-2 border-border-selected px-3.75":"border border-border-control px-4")}
                >
                    {value}
                    {note&&<span className="ml-auto text-body-sm text-ink-muted">{note}</span>}
                    {Icon&&<Icon fontSize={20} aria-hidden="true" className="ml-auto text-ink-muted"/>}
                </button>
                {children}
            </div>
        </div>
    )
}

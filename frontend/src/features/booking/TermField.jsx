// A field of the booking form that opens a picker (Dátum) or a sheet (Od, Do): it looks like an input but is a button.
// Selected / open: the 2px `border-selected` edge, drawn like Input does it (the padding shrinks, so the content does not move).
// `error` is the 2px `danger` edge (the term was taken meanwhile).
export default function TermField({label,value,open=false,error=false,haspopup="dialog",onClick,fieldRef}){
    const edge=error?"border-2 border-danger p-0":open?"border-2 border-border-selected p-0":"border border-border-control p-px"
    return(
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <span className="text-label">{label}</span>
            <button
                ref={fieldRef}
                type="button"
                aria-haspopup={haspopup}
                aria-expanded={open}
                aria-label={label+": "+value}
                onClick={onClick}
                className={"press tnum flex h-12 w-full items-center rounded-md bg-surface px-4 text-left text-body shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink "+edge}
            >
                {value}
            </button>
        </div>
    )
}

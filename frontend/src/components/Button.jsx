import { SpinnerIosRegular } from "@fluentui/react-icons";

// Reusable button. Two variants from design.md: "primary" (the single orange commit action) and "text" (everything quieter).
// Tailwind finds classes by reading source as plain text, so every class is written out in full (never built with "bg-"+color).
// `className` is for a layout detail of one place (a taller text button in the spot sheet), not for colours.
// `href` makes it a link that opens in a new tab (for the navigation to Google Maps); it has the same look.
// `busy` is the loading state: it keeps the colour, shows a spinner and ignores taps; `busyLabel` is what a screen reader hears.
const variants={
    primary:"h-14 px-6 bg-accent text-on-accent text-button active:scale-95 disabled:bg-surface-muted disabled:text-ink-subtle disabled:active:scale-100",
    // Only the final confirm of a destructive sheet (design.md, Buttons).
    danger:"h-14 px-6 bg-danger text-on-danger text-button active:scale-95 disabled:bg-surface-muted disabled:text-ink-subtle disabled:active:scale-100",
    text:"min-h-touch px-4 text-ink text-button-sm active:bg-surface-muted disabled:text-ink-subtle"
}

export default function Button({children,onClick,variant="primary",disabled=false,type="button",className="",href,busy=false,busyLabel}){
    const classes="inline-flex items-center justify-center gap-2 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink "+variants[variant]+(className?" "+className:"")
    if(href){
        return <a href={href} onClick={onClick} target="_blank" rel="noopener noreferrer" className={classes}>{children}</a>
    }
    return(
        <button
            type={type}
            onClick={busy?undefined:onClick}
            disabled={disabled}
            aria-disabled={disabled||undefined}
            aria-busy={busy||undefined}
            className={classes+(busy?" cursor-default active:scale-100":"")}
        >
            {busy?(
                <>
                    <SpinnerIosRegular fontSize={24} aria-hidden="true" className="animate-spin motion-reduce:animate-none"/>
                    <span className="sr-only">{busyLabel}</span>
                </>
            ):children}
        </button>
    )
}

import { SpinnerIosRegular } from "@fluentui/react-icons";

// Reusable button. Variants from design.md: "primary" (the single orange commit action), "text" (everything quieter),
// "danger" and "google" (the one outlined button: "Pokračovať cez Google").
// Tailwind finds classes by reading source as plain text, so every class is written out in full (never built with "bg-"+color).
// `className` is for a layout detail of one place (a taller text button in the spot sheet), not for colours.
// `href` makes it a link that opens in a new tab (for the navigation to Google Maps); it has the same look.
// `busy` is the loading state: it keeps the colour, shows a spinner and ignores taps; `busyLabel` is what a screen reader hears.
const variants={
    primary:"h-14 px-6 gap-2 bg-accent text-on-accent text-button disabled:bg-surface-muted disabled:text-ink-subtle",
    // Only the final confirm of a destructive sheet (design.md, Buttons).
    danger:"h-14 px-6 gap-2 bg-danger-fill text-on-danger text-button disabled:bg-surface-muted disabled:text-ink-subtle",
    google:"h-14 px-6 gap-3 border border-border-control bg-surface shadow-card text-heading text-ink disabled:bg-surface-muted disabled:text-ink-subtle",
    text:"min-h-touch gap-2 px-4 text-ink text-button-sm active:bg-surface-active disabled:text-ink-subtle"
}

export default function Button({children,onClick,variant="primary",disabled=false,type="button",className="",href,busy=false,busyLabel}){
    const classes="press inline-flex items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink "+variants[variant]+(className?" "+className:"")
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
            className={classes+(busy?" cursor-default":"")}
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

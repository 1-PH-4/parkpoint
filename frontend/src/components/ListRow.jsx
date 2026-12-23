import { ChevronRightRegular } from "@fluentui/react-icons";

// Grouped list (design.md, List row): a rounded card with 1px dividers between rows.
export function ListGroup({children}){
    return <div className="rounded-lg border border-border bg-surface shadow-card">{children}</div>
}

// One 56px row: leading icon, label, trailing caret. Rows do nothing unless `onClick` is given.
// `danger` colours the icon and label red (Odhlásiť sa).
// `value` is a short text before the caret (the current choice, "Zmeniť").
export default function ListRow({icon:Icon,label,value,onClick,caret=true,danger=false}){
    return(
        <button
            type="button"
            onClick={onClick}
            className={"flex min-h-14 w-full items-center gap-3 border-b border-border px-4 text-left text-body first:rounded-t-lg last:rounded-b-lg last:border-b-0 active:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink "+(danger?"text-danger":"")}
        >
            <Icon fontSize={24} aria-hidden="true" className={"shrink-0 "+(danger?"text-danger":"text-ink-muted")}/>
            <span className="min-w-0 flex-1">{label}</span>
            {value&&<span className="shrink-0 whitespace-nowrap text-segment font-medium text-ink-soft">{value}</span>}
            {caret&&<ChevronRightRegular fontSize={20} aria-hidden="true" className="shrink-0 text-ink-muted"/>}
        </button>
    )
}

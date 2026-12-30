import { ErrorCircleRegular } from "@fluentui/react-icons";

import Button from "../../components/Button";
import { strings } from "../../lib/strings";

// Empty state of design.md: a 72px circle with a 32px icon, one heading, one hint, an action only where the screen has none.
export function EmptyState({icon:Icon,title,hint,children}){
    return(
        <div className="flex min-h-full flex-col items-center justify-center px-4 py-5 text-center">
            <div className="flex size-18 items-center justify-center rounded-full bg-surface-sunken">
                <Icon fontSize={32} aria-hidden="true" className="text-ink-muted"/>
            </div>
            <h2 className="mt-4 max-w-65 text-heading">{title}</h2>
            <p className="mt-1.5 max-w-70 text-body-sm text-ink-muted">{hint}</p>
            {children&&<div className="mt-6">{children}</div>}
        </div>
    )
}

// Error state: what failed and that nothing is lost, one text button. `onRetry` is left out when retrying makes no sense (offline).
export function ErrorState({message,onRetry}){
    return(
        <div role="alert" className="flex min-h-full flex-col items-center justify-center px-4 py-5 text-center">
            <ErrorCircleRegular fontSize={32} aria-hidden="true" className="text-border-strong"/>
            <p className="mt-3 max-w-65 text-heading">{message}</p>
            {onRetry&&<div className="mt-2"><Button variant="text" onClick={onRetry}>{strings.common.retry}</Button></div>}
        </div>
    )
}

// Loading state: grey blocks at the height of the final layout, pulsing (still under reduced motion).
const block="rounded-md bg-skeleton motion-safe:animate-skeleton"

export function CurrentSkeleton(){
    return(
        <div aria-hidden="true" className="flex flex-col gap-3 px-4 pt-5 pb-4">
            <div className={block+" h-72 rounded-photo"}/>
            <div className={block+" mt-3 h-6 w-40"}/>
            <div className={block+" h-21"}/>
            <div className={block+" h-21"}/>
        </div>
    )
}

export function HistorySkeleton(){
    return(
        <div aria-hidden="true" className="flex flex-col gap-3 p-4">
            <div className={block+" h-7 w-32"}/>
            {[0,1,2,3].map((i)=><div key={i} className={block+" h-16"}/>)}
        </div>
    )
}

export function SavedSkeleton(){
    return(
        <div aria-hidden="true" className="flex flex-col gap-3.5 px-4 pt-5 pb-4">
            <div className={block+" h-52 rounded-photo"}/>
            <div className={block+" h-52 rounded-photo"}/>
        </div>
    )
}

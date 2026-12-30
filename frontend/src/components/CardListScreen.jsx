import Button from "./Button";
import DetailHeader from "./DetailHeader";
import OfflineBanner from "./OfflineBanner";
import { EmptyState, ErrorState } from "../features/bookings/BookingStates";

// The frame of a list of large cards (Moje vozidlá 8a, Platobné karty 9a): header, the list with its loading, error, offline
// and empty states, and the pinned orange add button. `children` are the cards; `empty` is {icon,title,hint};
// `sheet` is a ConfirmSheet to draw over the screen (the root is "relative" for that reason).
export default function CardListScreen({title,onBack,addLabel,onAdd,status,empty,online,errorText,offlineText,onRetry,isEmpty,sheet,children}){
    let body
    if(status==="loading") body=(
        <div aria-hidden="true" className="flex flex-col gap-3.5 p-4">
            <div className="h-52 rounded-photo bg-skeleton motion-safe:animate-skeleton"/>
            <div className="h-52 rounded-photo bg-skeleton motion-safe:animate-skeleton"/>
        </div>
    )
    else if(status==="error") body=<ErrorState message={online?errorText:offlineText} onRetry={online?onRetry:undefined}/>
    else if(isEmpty) body=<EmptyState icon={empty.icon} title={empty.title} hint={empty.hint}/>
    else body=<div className="flex flex-col gap-3.5 p-4">{children}</div>

    return(
        <div className="relative flex h-full flex-col bg-surface-muted motion-safe:animate-fade-up">
            <DetailHeader title={title} onBack={onBack}/>
            {!online&&<OfflineBanner>{offlineText}</OfflineBanner>}
            <div className="min-h-0 flex-1 overflow-y-auto">{body}</div>
            <div className="flex flex-none flex-col border-t border-border bg-surface px-4 pt-4 pb-sheet">
                <Button onClick={onAdd}>{addLabel}</Button>
            </div>
            {sheet}
        </div>
    )
}

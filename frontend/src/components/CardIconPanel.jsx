// The grey panel at the left of a 110px card, where a spot card has its photo. The icon is only decoration: the card's text says it all.
export default function CardIconPanel({icon:Icon}){
    return(
        <div className="flex w-28 shrink-0 items-center justify-center self-stretch bg-surface-muted">
            <Icon fontSize={32} aria-hidden="true" className="text-border-strong"/>
        </div>
    )
}

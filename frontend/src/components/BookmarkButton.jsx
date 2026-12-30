import { BookmarkFilled, BookmarkRegular } from "@fluentui/react-icons";

// The round save button in the top right corner of a card (Uložené cards, spot detail, the recommended card on the map).
// `saved` fills the icon and turns it orange; `label` is its name for a screen reader; `pressed` (optional) adds aria-pressed for a toggle.
// `small` is the quieter version for the map card (36px, grey circle, no shadow); the invisible tap area stays 48px.
// `plain` is the one beside the title of the spot card: no circle, 48px, in the flow of the row.
// Otherwise it is absolutely placed, so the parent must be `relative`; it is a sibling of a card button, never inside one.
export default function BookmarkButton({saved,label,pressed,small=false,plain=false,onClick}){
    const Icon=saved?BookmarkFilled:BookmarkRegular
    const size=plain
        ?"relative size-12 shrink-0 active:bg-surface-active"
        :"absolute before:absolute before:content-[''] "+(small
            ?"top-2.5 right-2.5 size-9 bg-surface-button before:-inset-1.5"
            :"top-3 right-3 size-10 bg-surface shadow-photo-button before:-inset-0.5")
    return(
        <button
            type="button"
            aria-label={label}
            aria-pressed={pressed}
            onClick={onClick}
            className={"press flex items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink "+size+" "+(saved?"text-accent":"text-ink")}
        >
            <Icon fontSize={small?18:plain?24:20} aria-hidden="true"/>
        </button>
    )
}

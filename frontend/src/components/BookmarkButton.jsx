import { BookmarkFilled, BookmarkRegular } from "@fluentui/react-icons";

// The round save button in the top right corner of a card (Uložené cards, spot detail, the recommended card on the map).
// `saved` fills the icon and turns it orange; `label` is its name for a screen reader; `pressed` (optional) adds aria-pressed for a toggle.
// `small` is the quieter version for the map card (36px, soft shadow); the invisible tap area stays 48px.
// It is absolutely placed, so the parent must be `relative`; it is a sibling of a card button, never inside one.
export default function BookmarkButton({saved,label,pressed,small=false,onClick}){
    const Icon=saved?BookmarkFilled:BookmarkRegular
    const size=small
        ?"top-2.5 right-2.5 size-9 shadow-card before:-inset-1.5"
        :"top-3 right-3 size-10 shadow-photo-button before:-inset-0.5"
    return(
        <button
            type="button"
            aria-label={label}
            aria-pressed={pressed}
            onClick={onClick}
            className={"press absolute flex items-center justify-center rounded-full bg-surface before:absolute before:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink "+size+" "+(saved?"text-accent":"text-ink")}
        >
            <Icon fontSize={small?18:20} aria-hidden="true"/>
        </button>
    )
}

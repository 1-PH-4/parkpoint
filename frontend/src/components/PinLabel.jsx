import { LocationRegular } from "@fluentui/react-icons";

// A small pin and a line of place text over a photo: the one used on the cards of Moje miesta and Uložené.
// The Regular pin is a hairline at 14px next to bold text; a stroke of the text colour thickens it.
export default function PinLabel({children}){
    return(
        <span className="flex items-center gap-1 text-label-sm text-on-ink">
            <LocationRegular fontSize={14} stroke="currentColor" strokeWidth={1} aria-hidden="true"/>
            {children}
        </span>
    )
}

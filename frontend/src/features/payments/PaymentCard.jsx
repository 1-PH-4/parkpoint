import { CheckmarkCircleRegular, DeleteRegular, MoreVerticalRegular, StarRegular } from "@fluentui/react-icons";

import { cardGradientClass } from "../../lib/cardGradient";
import { strings } from "../../lib/strings";
import ListingMenu from "../owner/ListingMenu";
import { brandLogos } from "./brandLogos";
import { methodName } from "./methodName";

const t=strings.payments

function BrandChip({brand}){
    const logo=brandLogos[brand]
    return(
        <span className="flex h-9 flex-none items-center rounded-sm bg-fixed-white px-3 text-label-sm text-on-fixed-white">
            {logo?<img src={logo.src} alt={t.brands[brand]} className={logo.height+" w-auto"}/>:t.brands[brand]}
        </span>
    )
}

// Dark payment card (9a): chip, the pale circle in the corner, "Predvolená" pill, three dots, name with the last four digits,
// expiry and the brand logo in a white chip at the bottom right. The menu is drawn outside the card (the card clips its content).
export default function PaymentCard({method,menuOpen,onMenu,onCloseMenu,onMakeDefault,onDelete}){
    const name=methodName(method)
    const items=[
        // The default method has nothing to switch to.
        ...(method.is_default?[]:[{key:"default",label:t.menu.makeDefault,icon:StarRegular,onClick:onMakeDefault}]),
        {key:"delete",label:t.menu.delete,icon:DeleteRegular,onClick:onDelete,danger:true},
    ]
    return(
        <div className="relative">
            <article className={"relative h-52 overflow-hidden rounded-photo text-on-ink shadow-payment-card "+cardGradientClass(method.card_gradient)}>
                <div aria-hidden="true" className="absolute -top-17.5 -right-15 size-55 rounded-full bg-card-sheen"/>
                <div aria-hidden="true" className="absolute top-21 left-4 h-7.5 w-10 rounded-xs bg-linear-to-br from-card-chip to-ink-on-dark"/>
                {method.is_default&&(
                    <span className="absolute top-3 left-3 flex h-7 items-center gap-1.5 rounded-full bg-chip-on-photo px-2.5 text-caption">
                        <CheckmarkCircleRegular fontSize={16} aria-hidden="true"/>
                        {t.defaultPill}
                    </span>
                )}
                <div className="absolute inset-x-4 bottom-3.5 flex items-end justify-between gap-3">
                    <div className="flex min-w-0 flex-col">
                        <h2 className="tnum truncate text-num-photo">{name}</h2>
                        <p className="tnum text-label-sm text-on-photo-muted">{t.validUntil+" "+method.expiry}</p>
                    </div>
                    <BrandChip brand={method.brand}/>
                </div>
                <button
                    type="button"
                    onClick={onMenu}
                    aria-label={t.options+" "+name}
                    aria-haspopup="menu"
                    aria-expanded={menuOpen}
                    className="press absolute top-3 right-3 flex size-10 items-center justify-center rounded-full bg-chip-on-photo focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                    <MoreVerticalRegular fontSize={20} aria-hidden="true"/>
                </button>
            </article>
            {menuOpen&&<ListingMenu label={t.options+" "+name} items={items} onClose={onCloseMenu}/>}
        </div>
    )
}

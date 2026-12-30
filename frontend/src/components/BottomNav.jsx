import { matchPath, NavLink, useLocation } from "react-router-dom";

// The whole height of the navigation: 75px (in rem, so it grows with the font) + the 1px border = the 76px of the mockup,
// + the safe area. AppLayout needs the same value for `pb-keyboard`.
export const NAV_HEIGHT="calc(4.6875rem + 1px + env(safe-area-inset-bottom))"

// Bottom navigation from design.md. It only draws the items it is given: {to, label, icon, activeIcon}.
// `activeIcon` is the filled variant; without one the same glyph serves both states.
// The black outline icons get a thicker line (stroke-icon-nav); the orange filled one does not.
// `disabled` draws the item like an inactive tab, but it is not a link: a tap does nothing.
export default function BottomNav({items}){
    const {pathname}=useLocation()
    // The same rule as NavLink with `end` below; -1 when no tab is active.
    const active=items.findIndex(({to,disabled})=>!disabled&&matchPath({path:to,end:true},pathname))
    return(
        <nav style={{height:NAV_HEIGHT}} className="relative shrink-0 border-t border-border bg-surface pb-safe-bottom">
            {/* One line for all tabs, one tab wide. It is not there without an active tab, so it never slides in from nowhere. */}
            {active>=0&&(
                <span
                    aria-hidden="true"
                    // Inline: the size and the place depend on the items.
                    style={{width:100/items.length+"%",transform:"translateX("+active*100+"%)"}}
                    className="pointer-events-none absolute top-0 left-0 z-10 h-0.5 bg-accent motion-safe:transition-transform motion-safe:duration-250 motion-safe:ease-slide"
                />
            )}
            <ul className="flex h-full">
                {items.map(({to,label,icon,activeIcon=icon,disabled=false})=>(
                    <li key={to} className="flex flex-1">
                        {disabled?(
                            <div
                                aria-disabled="true"
                                className="relative flex min-h-touch flex-1 flex-col items-center justify-center gap-1 text-nav text-ink-nav"
                            >
                                <span className="flex h-8 w-16 items-center justify-center">
                                    {(()=>{
                                        const Icon=icon
                                        return <Icon fontSize={30} aria-hidden="true" className="stroke-icon-nav text-ink-nav"/>
                                    })()}
                                </span>
                                {label}
                            </div>
                        ):(
                        /* `end`: "/owner" (Prehľad) must not light up on "/owner/spots". */
                        <NavLink
                            to={to}
                            end
                            className="active:bg-surface-active relative flex min-h-touch flex-1 flex-col items-center justify-center gap-1 text-nav text-ink-nav focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                        >
                            {({isActive})=>{
                                const Icon=isActive?activeIcon:icon
                                return(
                                    <>
                                        <span className="flex h-8 w-16 items-center justify-center">
                                            <Icon fontSize={30} aria-hidden="true" className={isActive?"text-accent":"stroke-icon-nav text-ink-nav"}/>
                                        </span>
                                        {label}
                                    </>
                                )
                            }}
                        </NavLink>
                        )}
                    </li>
                ))}
            </ul>
        </nav>
    )
}

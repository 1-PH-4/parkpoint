import { NavLink } from "react-router-dom";

// The whole height of the navigation: 75px (in rem, so it grows with the font) + the 1px border = the 76px of the mockup,
// + the safe area. AppLayout needs the same value for `pb-keyboard`.
export const NAV_HEIGHT="calc(4.6875rem + 1px + env(safe-area-inset-bottom))"

// Bottom navigation from design.md. It only draws the items it is given: {to, label, icon, activeIcon}.
// `activeIcon` is the filled variant; without one the same glyph serves both states.
// `disabled` draws the item like an inactive tab, but it is not a link: a tap does nothing.
export default function BottomNav({items}){
    return(
        <nav style={{height:NAV_HEIGHT}} className="shrink-0 border-t border-border bg-surface pb-safe-bottom">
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
                                        return <Icon fontSize={30} aria-hidden="true" className="text-ink-nav"/>
                                    })()}
                                </span>
                                {label}
                            </div>
                        ):(
                        /* `end`: "/owner" (Prehľad) must not light up on "/owner/spots". */
                        <NavLink
                            to={to}
                            end
                            className="active:bg-surface-muted relative flex min-h-touch flex-1 flex-col items-center justify-center gap-1 text-nav text-ink-nav focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                        >
                            {({isActive})=>{
                                const Icon=isActive?activeIcon:icon
                                return(
                                    <>
                                        {/* Absolute, so it takes no space and switching tab moves nothing. */}
                                        {isActive&&<span aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5 bg-accent"/>}
                                        <span className="flex h-8 w-16 items-center justify-center">
                                            <Icon fontSize={30} aria-hidden="true" className={isActive?"text-accent":"text-ink-nav"}/>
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

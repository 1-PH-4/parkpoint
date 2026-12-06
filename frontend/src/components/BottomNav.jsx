import { NavLink } from "react-router-dom";

// Bottom navigation from design.md. It only draws the items it is given: {to, label, icon}.
export default function BottomNav({items}){
    return(
        <nav className="shrink-0 border-t border-border bg-surface pb-safe-bottom">
            <ul className="flex h-16">
                {items.map(({to,label,icon:Icon})=>(
                    <li key={to} className="flex flex-1">
                        <NavLink
                            to={to}
                            className={({isActive})=>"flex min-h-touch flex-1 flex-col items-center justify-center gap-1 border-t-2 text-caption focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink "+(isActive?"border-accent text-ink":"border-transparent text-ink-muted")}
                        >
                            {({isActive})=>(
                                <>
                                    <Icon size={24} weight="bold" aria-hidden="true" className={isActive?"text-accent":""}/>
                                    {label}
                                </>
                            )}
                        </NavLink>
                    </li>
                ))}
            </ul>
        </nav>
    )
}

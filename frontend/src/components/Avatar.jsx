// Placeholder for the user's photo (design.md, Bottom navigation): grey disc with a light silhouette.
// 28px in the navigation; `size` makes it larger on the profile screens. When its tab is active,
// an orange ring with a 2px gap marks it (outline, so nothing moves).
export default function Avatar({active=false,size=28}){
    return(
        <span className={"flex rounded-full "+(active?"outline-2 outline-offset-2 outline-accent":"")}>
            <svg aria-hidden="true" width={size} height={size} viewBox="0 0 28 28" className="block overflow-hidden rounded-full">
                <rect width="28" height="28" className="fill-avatar-placeholder"/>
                <circle cx="14" cy="11" r="5.5" className="fill-surface-muted"/>
                <ellipse cx="14" cy="27" rx="11" ry="9" className="fill-surface-muted"/>
            </svg>
        </span>
    )
}

// The same avatar for the active state: BottomNav takes a component per state.
export function ActiveAvatar(){
    return <Avatar active/>
}

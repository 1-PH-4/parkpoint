import useProfile from "../hooks/useProfile";

// The user's photo, or the placeholder (design.md, Bottom navigation): grey disc with a light silhouette.
// 28px in the navigation; `size` makes it larger on the profile screens. `photo` is the picture URL; without it the placeholder shows.
// When its tab is active, an orange ring with a 2px gap marks it (outline, so nothing moves).
export default function Avatar({active=false,size=28,photo=null}){
    return(
        <span className={"flex rounded-full "+(active?"outline-2 outline-offset-2 outline-accent":"")}>
            {photo?(
                // style, not width/height attributes: Tailwind's img{height:auto} overrides the height attribute.
                <img src={photo} alt="" style={{width:size,height:size}} className="block rounded-full object-cover"/>
            ):(
                <svg aria-hidden="true" width={size} height={size} viewBox="0 0 28 28" className="block overflow-hidden rounded-full">
                    <rect width="28" height="28" className="fill-avatar-placeholder"/>
                    <circle cx="14" cy="11" r="5.5" className="fill-surface-muted"/>
                    <ellipse cx="14" cy="27" rx="11" ry="9" className="fill-surface-muted"/>
                </svg>
            )}
        </span>
    )
}

// The signed-in user's own avatar for the Profil tab: BottomNav takes a component per state.
export function NavAvatar(){
    return <Avatar photo={useProfile().photo_url}/>
}

export function ActiveAvatar(){
    return <Avatar active photo={useProfile().photo_url}/>
}

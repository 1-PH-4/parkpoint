import useProfile from "../hooks/useProfile";
import { avatarColorByKey } from "../lib/cardGradient";

const initial=(name)=>Array.from(name.trim())[0]?.toLocaleUpperCase("sk")??""

// The person's photo, or a coloured circle with white initials ("DD", or one letter when only the first name is known).
// The colour comes from the full name as given; for a customer the owner passes `color` from the server and only the first letter of the surname. 28px in the navigation.
// The letters are SVG text in a 28-unit box, so they grow with `size` without a text style per size.
// When its tab is active, an orange ring with a 2px gap marks it (outline, so nothing moves).
export default function Avatar({active=false,size=28,photo=null,firstName,lastName="",color}){
    const initials=initial(firstName)+initial(lastName)
    const units=initials.length>1?(size>40?10:11):12
    return(
        <span className={"flex shrink-0 rounded-full "+(active?"outline-2 outline-offset-2 outline-accent":"")}>
            {photo?(
                // style, not width/height attributes: Tailwind's img{height:auto} overrides the height attribute.
                <img src={photo} alt="" style={{width:size,height:size}} className="block rounded-full object-cover"/>
            ):(
                <span aria-hidden="true" style={{width:size,height:size}} className={"block rounded-full text-on-ink "+avatarColorByKey(color,firstName+" "+lastName)}>
                    <svg viewBox="0 0 28 28" className="block size-full fill-current font-bold">
                        <text x="14" y="14" textAnchor="middle" dominantBaseline="central" fontSize={units}>{initials}</text>
                    </svg>
                </span>
            )}
        </span>
    )
}

// The signed-in user's own avatar for the Profil tab: BottomNav takes a component per state.
function OwnAvatar({active}){
    const {photo_url,first_name,last_name}=useProfile()
    return <Avatar active={active} photo={photo_url} firstName={first_name} lastName={last_name}/>
}

export function NavAvatar(){
    return <OwnAvatar/>
}

export function ActiveAvatar(){
    return <OwnAvatar active/>
}

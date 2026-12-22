import {
    CalendarCheckmarkFilled, CalendarCheckmarkRegular, DataBarVerticalFilled, DataBarVerticalRegular,
    LocationFilled, LocationRegular, MapFilled, MapRegular,
} from "@fluentui/react-icons";
import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";

import useKeyboardOpen from "../hooks/useKeyboardOpen";
import useMode from "../hooks/useMode";
import { strings } from "../lib/strings";
import { ActiveAvatar, NavAvatar } from "./Avatar";
import BottomNav from "./BottomNav";

// Tabs of each mode, left to right. The main tab is always in the centre.
// Profil shows the user's avatar; when the tab is active it gets an orange ring (and the bar).
const customerTabs=[
    {to:"/bookings",label:strings.nav.bookings,icon:CalendarCheckmarkRegular,activeIcon:CalendarCheckmarkFilled},
    {to:"/map",label:strings.nav.map,icon:MapRegular,activeIcon:MapFilled},
    {to:"/profile",label:strings.nav.profile,icon:NavAvatar,activeIcon:ActiveAvatar},
]
const ownerTabs=[
    {to:"/owner/spots",label:strings.nav.spots,icon:LocationRegular,activeIcon:LocationFilled},
    {to:"/owner",label:strings.nav.overview,icon:DataBarVerticalRegular,activeIcon:DataBarVerticalFilled},
    {to:"/owner/profile",label:strings.nav.profile,icon:NavAvatar,activeIcon:ActiveAvatar},
]

// `nav={false}` is for screens opened on top of a tab (detail, edit profile, notifications): they have no bottom navigation.
export default function AppLayout({nav=true}){
    const {owner}=useMode()
    // The screen height ignores the on-screen keyboard: while a text field has focus a resize is the keyboard opening,
    // so the layout keeps its height and the keyboard simply covers the bottom, with the navigation on it.
    const keyboardOpen=useKeyboardOpen()
    const [height,setHeight]=useState(()=>window.innerHeight)
    useEffect(()=>{
        if(keyboardOpen) return
        const onResize=()=>setHeight(window.innerHeight)
        window.addEventListener('resize',onResize)
        return()=>window.removeEventListener('resize',onResize)
    },[keyboardOpen])
    return(
        // Inline styles: the height is measured in JavaScript; --nav-height (the 76px of BottomNav) tells `pb-keyboard` how much of the
        // keyboard lies over the navigation, below the screen itself.
        <div style={{height,"--nav-height":nav?"calc(76px + env(safe-area-inset-bottom))":"0px"}} className="mx-auto flex w-full max-w-120 flex-col bg-surface">
            <main className="relative min-h-0 flex-1">
                {/* No key and no entrance animation: a mode switch changes only what differs between the modes. */}
                <Outlet/>
            </main>
            {/* The keyboard slides over the navigation, which stays in its place; inert keeps taps and focus out. */}
            {nav&&(
                <div inert={keyboardOpen} className="shrink-0">
                    <BottomNav items={owner?ownerTabs:customerTabs}/>
                </div>
            )}
        </div>
    )
}

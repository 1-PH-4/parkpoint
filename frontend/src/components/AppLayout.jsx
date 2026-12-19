import {
    CalendarCheckmarkFilled, CalendarCheckmarkRegular, DataBarVerticalFilled, DataBarVerticalRegular,
    LocationFilled, LocationRegular, MapFilled, MapRegular,
} from "@fluentui/react-icons";
import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";

import useMode from "../hooks/useMode";
import { strings } from "../lib/strings";
import Avatar, { ActiveAvatar } from "./Avatar";
import BottomNav from "./BottomNav";

// Tabs of each mode, left to right. The main tab is always in the centre.
// Profil shows the user's avatar; when the tab is active it gets an orange ring (and the bar).
const customerTabs=[
    {to:"/bookings",label:strings.nav.bookings,icon:CalendarCheckmarkRegular,activeIcon:CalendarCheckmarkFilled,disabled:true},
    {to:"/map",label:strings.nav.map,icon:MapRegular,activeIcon:MapFilled},
    {to:"/profile",label:strings.nav.profile,icon:Avatar,activeIcon:ActiveAvatar},
]
const ownerTabs=[
    {to:"/owner/spots",label:strings.nav.spots,icon:LocationRegular,activeIcon:LocationFilled},
    {to:"/owner",label:strings.nav.overview,icon:DataBarVerticalRegular,activeIcon:DataBarVerticalFilled},
    {to:"/owner/profile",label:strings.nav.profile,icon:Avatar,activeIcon:ActiveAvatar},
]

// `nav={false}` is for screens opened on top of a tab (detail, edit profile, notifications): they have no bottom navigation.
export default function AppLayout({nav=true}){
    const {owner}=useMode()
    // The screen height ignores the on-screen keyboard: while a field has focus a resize is the keyboard opening,
    // so the layout keeps its height and the bottom navigation stays where it is (the keyboard simply covers it).
    const [height,setHeight]=useState(()=>window.innerHeight)
    useEffect(()=>{
        const onResize=()=>{
            const tag=document.activeElement?.tagName
            if(tag==='INPUT'||tag==='TEXTAREA') return
            setHeight(window.innerHeight)
        }
        window.addEventListener('resize',onResize)
        return()=>window.removeEventListener('resize',onResize)
    },[])
    return(
        // The one inline style: the height is measured in JavaScript.
        <div style={{height}} className="mx-auto flex w-full max-w-120 flex-col bg-surface">
            <main className="relative min-h-0 flex-1">
                {/* No key and no entrance animation: a mode switch changes only what differs between the modes. */}
                <Outlet/>
            </main>
            {nav&&<BottomNav items={owner?ownerTabs:customerTabs}/>}
        </div>
    )
}

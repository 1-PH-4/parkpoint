import {
    CalendarCheckmarkFilled, CalendarCheckmarkRegular, DataBarVerticalFilled, DataBarVerticalRegular,
    LocationFilled, LocationRegular, MapFilled, MapRegular,
} from "@fluentui/react-icons";
import { Outlet, useLocation } from "react-router-dom";

import useMode from "../hooks/useMode";
import { strings } from "../lib/strings";
import Avatar, { ActiveAvatar } from "./Avatar";
import BottomNav from "./BottomNav";

// Tabs of each mode, left to right. The main tab is always in the centre.
// Profil shows the user's avatar; when the tab is active it gets an orange ring (and the bar).
const customerTabs=[
    {to:"/bookings",label:strings.nav.bookings,icon:CalendarCheckmarkRegular,activeIcon:CalendarCheckmarkFilled},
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
    const {state}=useLocation()
    return(
        <div className="mx-auto flex h-dvh w-full max-w-120 flex-col bg-surface">
            <main className="relative min-h-0 flex-1">
                {/* After a mode switch the new screen fades in (the key remounts it). A plain tab change stays still. */}
                <div key={owner} className={"h-full "+(state?.modeSwitch?"motion-safe:animate-fade-up":"")}>
                    <Outlet/>
                </div>
            </main>
            {nav&&<BottomNav items={owner?ownerTabs:customerTabs}/>}
        </div>
    )
}

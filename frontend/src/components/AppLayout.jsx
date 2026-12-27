import {
    DataBarVerticalFilled, DataBarVerticalRegular,
    LocationFilled, LocationRegular, MapFilled, MapRegular, TicketHorizontalFilled, TicketHorizontalRegular,
} from "@fluentui/react-icons";
import { Outlet } from "react-router-dom";

import useKeyboardOpen from "../hooks/useKeyboardOpen";
import useMode from "../hooks/useMode";
import { strings } from "../lib/strings";
import { ActiveAvatar, NavAvatar } from "./Avatar";
import BottomNav, { NAV_HEIGHT } from "./BottomNav";

// Tabs of each mode, left to right. The main tab is always in the centre.
// Profil shows the user's avatar; when the tab is active it gets an orange ring (and the bar).
const customerTabs=[
    {to:"/bookings",label:strings.nav.bookings,icon:TicketHorizontalRegular,activeIcon:TicketHorizontalFilled},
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
    // The app keeps the height it had without the on-screen keyboard: the keyboard only covers its bottom, with the navigation on it.
    const {keyboardOpen,screenHeight}=useKeyboardOpen()
    return(
        // Inline styles: the height is measured in JavaScript; --nav-height (the height of BottomNav) tells `pb-keyboard` how much of the
        // keyboard lies over the navigation, below the screen itself. --sheet-cover is the same height for a sheet that covers the
        // navigation (BottomSheet, coverNav), which has to set --nav-height to 0 for itself.
        <div style={{height:screenHeight,"--nav-height":nav?NAV_HEIGHT:"0px","--sheet-cover":nav?NAV_HEIGHT:"0px"}} className="mx-auto flex w-full max-w-120 flex-col bg-surface">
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

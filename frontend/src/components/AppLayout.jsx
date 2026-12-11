import { CalendarCheckmarkFilled, CalendarCheckmarkRegular, MapFilled, MapRegular } from "@fluentui/react-icons";
import { Outlet } from "react-router-dom";

import { strings } from "../lib/strings";
import Avatar, { ActiveAvatar } from "./Avatar";
import BottomNav from "./BottomNav";

// Customer-mode tabs, left to right. The main tab (map) is in the centre.
// Profil shows the user's avatar; when the tab is active it gets an orange ring (and the bar).
const customerTabs=[
    {to:"/bookings",label:strings.nav.bookings,icon:CalendarCheckmarkRegular,activeIcon:CalendarCheckmarkFilled},
    {to:"/map",label:strings.nav.map,icon:MapRegular,activeIcon:MapFilled},
    {to:"/profile",label:strings.nav.profile,icon:Avatar,activeIcon:ActiveAvatar},
]

export default function AppLayout(){
    // pt-safe-top is a solid white strip (the layout is bg-surface) above every screen, so the map never lies under the status bar.
    return(
        <div className="mx-auto flex h-dvh w-full max-w-120 flex-col bg-surface pt-safe-top">
            <main className="relative min-h-0 flex-1">
                <Outlet/>
            </main>
            <BottomNav items={customerTabs}/>
        </div>
    )
}

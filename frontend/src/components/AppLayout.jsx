import { CalendarCheck, MapTrifold, User } from "@phosphor-icons/react";
import { Outlet } from "react-router-dom";

import { strings } from "../lib/strings";
import BottomNav from "./BottomNav";

// Customer-mode tabs, left to right. The main tab (map) is in the centre.
const customerTabs=[
    {to:"/bookings",label:strings.nav.bookings,icon:CalendarCheck},
    {to:"/map",label:strings.nav.map,icon:MapTrifold},
    {to:"/profile",label:strings.nav.profile,icon:User},
]

export default function AppLayout(){
    return(
        <div className="mx-auto flex h-dvh w-full max-w-120 flex-col bg-surface">
            <main className="relative min-h-0 flex-1">
                <Outlet/>
            </main>
            <BottomNav items={customerTabs}/>
        </div>
    )
}

import { useState } from "react";

import { mockBookings } from "../api/mock/bookings";
import ScreenHeader from "../components/ScreenHeader";
import SegmentedControl from "../components/SegmentedControl";
import BookingList from "../features/bookings/BookingList";
import { splitBookings } from "../features/bookings/bookingLists";
import { strings } from "../lib/strings";

const tabs=[
    {value:"active",label:strings.bookings.active},
    {value:"history",label:strings.bookings.history},
]

// shortcut: reads the mock directly; becomes an api call with the backend.
const lists=splitBookings(mockBookings)

// Moje rezervácie. The two lists switch immediately, with no animation.
export default function BookingsPage(){
    const [tab,setTab]=useState("active")
    return(
        <div className="flex h-full flex-col bg-surface-muted">
            <ScreenHeader title={strings.bookings.title}>
                <SegmentedControl options={tabs} value={tab} onChange={setTab} label={strings.bookings.tabsLabel}/>
            </ScreenHeader>
            <div className="min-h-0 flex-1 overflow-y-auto">
                <div className="p-4">
                    <BookingList bookings={lists[tab]}/>
                </div>
            </div>
        </div>
    )
}

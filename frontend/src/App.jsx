import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import AppLayout from "./components/AppLayout";
// import BookingsPage from "./pages/BookingsPage";  // bookings disabled: re-enable together with the route below
import BookingForm from "./features/booking/BookingForm";
import BookingSummary from "./features/booking/BookingSummary";
import BookingPage from "./pages/BookingPage";
import EditProfilePage from "./pages/EditProfilePage";
import MapPage from "./pages/MapPage";
import NotificationsPage from "./pages/NotificationsPage";
import OwnerSpotsPage from "./pages/OwnerSpotsPage";
import OwnerOverviewPage from "./pages/OwnerOverviewPage";
import ProfilePage from "./pages/ProfilePage";
import SpotDetailPage from "./pages/SpotDetailPage";

// The mode is read from the path: everything under /owner is owner mode (hooks/useMode).
export default function App(){
    return(
        <BrowserRouter>
            <Routes>
                {/* Screens with the bottom navigation. */}
                <Route element={<AppLayout/>}>
                    <Route index element={<Navigate to="/map" replace/>}/>
                    <Route path="map" element={<MapPage/>}/>
                    {/* Bookings disabled for now. To re-enable: restore the BookingsPage import, swap in the commented route, and remove `disabled:true` in AppLayout. */}
                    <Route path="bookings" element={<Navigate to="/map" replace/>}/>
                    {/* <Route path="bookings" element={<BookingsPage/>}/> */}
                    <Route path="profile" element={<ProfilePage/>}/>
                    <Route path="owner" element={<OwnerOverviewPage/>}/>
                    <Route path="owner/spots" element={<OwnerSpotsPage/>}/>
                    <Route path="owner/profile" element={<ProfilePage/>}/>
                </Route>
                {/* Screens opened on top of a tab: no bottom navigation. */}
                <Route element={<AppLayout nav={false}/>}>
                    <Route path="spots/:id" element={<SpotDetailPage/>}/>
                    {/* Booking flow: the form (2b) and the summary (2c) share the term through the layout route. */}
                    <Route path="spots/:id/book" element={<BookingPage/>}>
                        <Route index element={<BookingForm/>}/>
                        <Route path="summary" element={<BookingSummary/>}/>
                    </Route>
                    <Route path="profile/edit" element={<EditProfilePage/>}/>
                    <Route path="owner/profile/edit" element={<EditProfilePage/>}/>
                    <Route path="notifications" element={<NotificationsPage/>}/>
                    <Route path="owner/notifications" element={<NotificationsPage/>}/>
                </Route>
            </Routes>
        </BrowserRouter>
    )
}

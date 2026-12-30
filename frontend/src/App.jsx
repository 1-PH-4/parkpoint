import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import AppLayout from "./components/AppLayout";
import BookingDetailPage from "./pages/BookingDetailPage";
import BookingsPage from "./pages/BookingsPage";
import BookingForm from "./features/booking/BookingForm";
import BookingSummary from "./features/booking/BookingSummary";
import TimeScreen from "./features/booking/TimeScreen";
import AddSpotAvailabilityPage from "./pages/AddSpotAvailabilityPage";
import AddSpotDetailsPage from "./pages/AddSpotDetailsPage";
import AddSpotEntryPage from "./pages/AddSpotEntryPage";
import AddSpotLocationPage from "./pages/AddSpotLocationPage";
import AddSpotPage from "./pages/AddSpotPage";
import AddSpotPhotosPage from "./pages/AddSpotPhotosPage";
import AddSpotPricePage from "./pages/AddSpotPricePage";
import BookingPage from "./pages/BookingPage";
import EditProfilePage from "./pages/EditProfilePage";
import MapPage from "./pages/MapPage";
import NotificationsPage from "./pages/NotificationsPage";
import OwnerAvailabilityPage from "./pages/OwnerAvailabilityPage";
import OwnerCalendarPage from "./pages/OwnerCalendarPage";
import OwnerSpotsPage from "./pages/OwnerSpotsPage";
import OwnerOverviewPage from "./pages/OwnerOverviewPage";
import OwnerReservationPage from "./pages/OwnerReservationPage";
import OwnerTimelinePage from "./pages/OwnerTimelinePage";
import OwnerSpotCodePage from "./pages/OwnerSpotCodePage";
import OwnerSpotEditPage from "./pages/OwnerSpotEditPage";
import OwnerSpotPhotosPage from "./pages/OwnerSpotPhotosPage";
import OwnerSpotPricePage from "./pages/OwnerSpotPricePage";
import AppearancePage from "./pages/AppearancePage";
import LoginPage from "./pages/LoginPage";
import SettingsPage from "./pages/SettingsPage";
import SpotDetailPage from "./pages/SpotDetailPage";
import AddPaymentMethodPage from "./pages/AddPaymentMethodPage";
import PaymentMethodsPage from "./pages/PaymentMethodsPage";
import ProfilePage from "./pages/ProfilePage";
import VehicleEditPage from "./pages/VehicleEditPage";
import VehiclesPage from "./pages/VehiclesPage";

// The mode is read from the path: everything under /owner is owner mode (hooks/useMode).
export default function App(){
    return(
        <BrowserRouter>
            <Routes>
                {/* Screens with the bottom navigation. */}
                <Route element={<AppLayout/>}>
                    <Route index element={<Navigate to="/map" replace/>}/>
                    {/* One map screen for both: /spots/:id is the spot card expanded into the detail. */}
                    <Route element={<MapPage/>}>
                        <Route path="map"/>
                        <Route path="spots/:id"/>
                    </Route>
                    <Route path="bookings" element={<BookingsPage/>}/>
                    <Route path="profile" element={<ProfilePage/>}/>
                    <Route path="owner" element={<OwnerOverviewPage/>}/>
                    <Route path="owner/spots" element={<OwnerSpotsPage/>}/>
                    <Route path="owner/profile" element={<ProfilePage/>}/>
                </Route>
                {/* Screens opened on top of a tab: no bottom navigation. */}
                <Route element={<AppLayout nav={false}/>}>
                    <Route path="bookings/:id" element={<BookingDetailPage/>}/>
                    {/* Detail miesta from Uložené; /spots/:id without "detail" is the sheet on the map. */}
                    <Route path="spots/:id/detail" element={<SpotDetailPage/>}/>
                    <Route path="owner/reservations/:id" element={<OwnerReservationPage/>}/>
                    {/* Pridať miesto: one layout route holds the draft, the steps are its children. "new" is matched before ":id". */}
                    <Route path="owner/spots/new" element={<AddSpotPage/>}>
                        <Route index element={<Navigate to="location" replace/>}/>
                        <Route path="location" element={<AddSpotLocationPage/>}/>
                        <Route path="details" element={<AddSpotDetailsPage/>}/>
                        <Route path="entry" element={<AddSpotEntryPage/>}/>
                        <Route path="photos" element={<AddSpotPhotosPage/>}/>
                        <Route path="price" element={<AddSpotPricePage/>}/>
                        <Route path="availability" element={<AddSpotAvailabilityPage/>}/>
                    </Route>
                    <Route path="owner/spots/:id/timeline" element={<OwnerTimelinePage/>}/>
                    <Route path="owner/spots/:id/edit" element={<OwnerSpotEditPage/>}/>
                    <Route path="owner/spots/:id/photos" element={<OwnerSpotPhotosPage/>}/>
                    <Route path="owner/spots/:id/code" element={<OwnerSpotCodePage/>}/>
                    <Route path="owner/spots/:id/price" element={<OwnerSpotPricePage/>}/>
                    <Route path="owner/spots/:id/availability" element={<OwnerAvailabilityPage/>}/>
                    <Route path="owner/spots/:id/availability/calendar" element={<OwnerCalendarPage/>}/>
                    {/* Booking flow: the form (2a), the time (12e) and the summary (2b) share the term through the layout route. */}
                    <Route path="spots/:id/book" element={<BookingPage/>}>
                        <Route index element={<BookingForm/>}/>
                        <Route path="summary" element={<BookingSummary/>}/>
                        <Route path="time" element={<TimeScreen/>}/>
                    </Route>
                    <Route path="profile/vehicles" element={<VehiclesPage/>}/>
                    <Route path="profile/vehicles/new" element={<VehicleEditPage/>}/>
                    <Route path="profile/vehicles/:id/edit" element={<VehicleEditPage/>}/>
                    <Route path="profile/payment-methods" element={<PaymentMethodsPage/>}/>
                    <Route path="profile/payment-methods/new" element={<AddPaymentMethodPage/>}/>
                    <Route path="profile/edit" element={<EditProfilePage/>}/>
                    <Route path="owner/profile/edit" element={<EditProfilePage/>}/>
                    <Route path="profile/settings" element={<SettingsPage/>}/>
                    <Route path="owner/profile/settings" element={<SettingsPage/>}/>
                    <Route path="profile/settings/appearance" element={<AppearancePage/>}/>
                    <Route path="owner/profile/settings/appearance" element={<AppearancePage/>}/>
                    <Route path="login" element={<LoginPage/>}/>
                    <Route path="notifications" element={<NotificationsPage/>}/>
                    <Route path="owner/notifications" element={<NotificationsPage/>}/>
                </Route>
            </Routes>
        </BrowserRouter>
    )
}

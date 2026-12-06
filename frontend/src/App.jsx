import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import AppLayout from "./components/AppLayout";
import BookingsPage from "./pages/BookingsPage";
import MapPage from "./pages/MapPage";
import ProfilePage from "./pages/ProfilePage";

export default function App(){
    return(
        <BrowserRouter>
            <Routes>
                <Route element={<AppLayout/>}>
                    <Route index element={<Navigate to="/map" replace/>}/>
                    <Route path="map" element={<MapPage/>}/>
                    <Route path="bookings" element={<BookingsPage/>}/>
                    <Route path="profile" element={<ProfilePage/>}/>
                </Route>
            </Routes>
        </BrowserRouter>
    )
}

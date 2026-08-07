import {BrowserRouter,Routes, Route} from "react-router-dom";
import LoginPages from "@/pages/auth/LoginPages";

export default function AppRoutes() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/auth/login" element={<LoginPages/>} />
            </Routes>
        </BrowserRouter>
    );
}
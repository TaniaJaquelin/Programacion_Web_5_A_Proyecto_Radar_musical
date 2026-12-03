import { BrowserRouter, Routes, Route } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ArtistPage from "./pages/ArtistPage";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<LoginPage/>}/>
                <Route path="/register" element={<RegisterPage/>}/>
                <Route path="/artists/:id" element={<ArtistPage/>}/>
                <Route path="/artists" element={<ArtistPage/>}/>
            </Routes>
        </BrowserRouter>
    )
}

export default App
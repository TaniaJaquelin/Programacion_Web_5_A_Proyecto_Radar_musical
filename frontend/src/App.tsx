import { BrowserRouter, Routes, Route } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import HomePage from "./pages/HomePage";
import ArtistPage from "./pages/ArtistPage";
import EditProfilePage from "./pages/EditProfilePage";
import UploadMusicPage from "./pages/UploadMusicPage";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<LoginPage/>}/>
                <Route path="/register" element={<RegisterPage/>}/>
                <Route path="/home" element={<HomePage/>}/>
                <Route path="/artists/:id" element={<ArtistPage/>}/>
                <Route path="/artists" element={<ArtistPage/>}/>
                <Route path="/upload" element={<UploadMusicPage/>}/>
                <Route path="/profile/edit" element={<EditProfilePage/>}/>
            </Routes>
        </BrowserRouter>
    )
}

export default App
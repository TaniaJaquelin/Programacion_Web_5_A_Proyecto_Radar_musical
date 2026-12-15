import { Link, useLocation } from "react-router-dom";
import "./Sidebar.css";

type SidebarProps = {
    userName?: string;
    userRole?: string;
};

const NAV_ITEMS = [
    { label: "Home", path: "/home" },
    { label: "Artists", path: "/artists" },
    { label: "Upload Music", path: "/upload" },
    { label: "Edit Profile", path: "/profile/edit" },
    { label: "Sign Out", path: "/" }
];

export default function Sidebar({
    userName = "Explorer",
    userRole = "Radar Member"
}: SidebarProps) {
    const location = useLocation();

    const isActive = (path: string) => {
        if (path === "/") return false;
        return path === "/artists"
            ? location.pathname.startsWith("/artists")
            : location.pathname === path;
    };

    const initials = userName.trim().slice(0, 2).toUpperCase() || "RM";

    return (
        <aside className="home-sidebar">
            <div>
                <div className="home-logo">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="10" stroke="#7C3AED" strokeWidth="2.2" />
                        <circle cx="12" cy="12" r="4" fill="#3B82F6" />
                    </svg>
                    <h2>Radar Musical</h2>
                </div>

                <nav className="home-nav">
                    {NAV_ITEMS.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={
                                isActive(item.path)
                                    ? "home-nav-link home-nav-link-active"
                                    : "home-nav-link"
                            }
                        >
                            {item.label}
                        </Link>
                    ))}
                </nav>
            </div>

            <div className="home-user-card">
                <div className="home-user-avatar">{initials}</div>
                <div className="home-user-info">
                    <span className="home-user-name">{userName}</span>
                    <span className="home-user-role">{userRole}</span>
                </div>
            </div>
        </aside>
    );
}
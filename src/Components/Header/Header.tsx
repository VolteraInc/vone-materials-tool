import { useEffect, useRef, useState } from "react";
import { ListIcon, UserCircleIcon, SignOutIcon } from "@phosphor-icons/react";
import { useAuth } from "../Authentication/AuthContext"; // adjust path
import "./_Header.scss";

interface HeaderProps {
    onMenuClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
    const { currentUser, logout } = useAuth();
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    // Close on outside click or Escape
    useEffect(() => {
        if (!menuOpen) return;
        const onClick = (e: MouseEvent) => {
            if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
        };
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
        document.addEventListener("mousedown", onClick);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", onClick);
            document.removeEventListener("keydown", onKey);
        };
    }, [menuOpen]);

    return (
        <div className="site-header">
            <div className="header-content">
                <button
                    className="menu-button"
                    type="button"
                    aria-label="Toggle side navigation"
                    onClick={onMenuClick}
                >
                    <ListIcon size={20} />
                </button>
                <img alt="Voltera" src="/brand_image_v2.png" height="20" width="130" />

                <div className="profile" ref={menuRef}>
                    <p className="profile__email">{currentUser?.email}</p>
                    <button
                        className="profile__button"
                        type="button"
                        aria-label="Account menu"
                        aria-haspopup="menu"
                        aria-expanded={menuOpen}
                        onClick={() => setMenuOpen((o) => !o)}
                    >
                        {currentUser?.photoURL ? (
                            <img
                                className="profile__avatar"
                                src={currentUser.photoURL}
                                alt=""
                                referrerPolicy="no-referrer"
                            />
                        ) : (
                            <UserCircleIcon size={28} />
                        )}
                    </button>

                    {/*
                    {menuOpen && (
                        <div className="profile__menu" role="menu">
                            <p className="profile__email">{currentUser?.email}</p>
                            <button
                                className="profile__item"
                                type="button"
                                role="menuitem"
                                onClick={() => { setMenuOpen(false); logout(); }}
                            >
                                <SignOutIcon size={16} /> Sign out
                            </button>
                        </div>
                    )}
                    */}
                </div>
            </div>
        </div>
    );
};

export default Header;
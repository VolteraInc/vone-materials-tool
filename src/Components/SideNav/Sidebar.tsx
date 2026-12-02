import React from "react";
import { useHistory, useLocation } from "react-router-dom";
import "./_SideNav.scss";
import { SidebarData } from "./SidebarData";
import Logout from "../Authentication/Logout";

interface SidebarProps {
  open: boolean;
  onHomeClick: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ open, onHomeClick }) => {
  const history = useHistory();
  const { pathname } = useLocation();

  const isActive = (link: string) =>
    link === "/" ? pathname === "/" : pathname.startsWith(link);

  return (
    <div className={`Sidebar${open ? "" : " hidden"}`}>
      <ul className="SidebarList">
        <div>
          {SidebarData.map((val, key) => {
            return (
              <li
                key={key}
                className={`row${isActive(val.link) ? " active" : ""}`}
                onClick={() => {
                  if (val.link === "/") onHomeClick();
                  history.push(val.link);
                }}
              >
                <div className="icon">{val.icon}</div>
                <div className="title">{val.title}</div>
              </li>
            );
          })}
        </div>
        <div className="logout">
          <Logout icon="icon" title="title" />
        </div>
      </ul>
    </div>
  );
};

export default Sidebar;

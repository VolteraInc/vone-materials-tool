import { HouseIcon, GaugeIcon, UserCircleIcon, DatabaseIcon } from "@phosphor-icons/react";

//change to hook to avoir rerendering?
export const SidebarData = [
  {
    title: "DASHBOARD",
    icon: <GaugeIcon size={20} />,
    link: "/dashboard",
  },
  {
    title: "V-ONE",
    icon: <DatabaseIcon size={20} />,
    link: "/vone",
  },
  {
    title: "ACCOUNT",
    icon: <UserCircleIcon size={20} />,
    link: "/account",
  },
];

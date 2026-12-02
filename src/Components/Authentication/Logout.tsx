import React from "react";
import { useHistory } from "react-router-dom";
import { useAuth } from "./AuthContext";
// import ExitToAppIcon from "@material-ui/icons/ExitToApp";
import { SignOutIcon } from "@phosphor-icons/react";

type styling = {
  icon: string;
  title: string;
};

const Logout: React.FC<styling> = (props) => {
  const { logout }: any = useAuth();
  const history = useHistory();
  async function handleLogout() {
    try {
      await logout();
    } catch {
      console.log("Failed to log out");
    } finally {
      console.log("done");
      history.push("/login");
    }
  }
  return (
    <li
      key="logout"
      className="row"
      onClick={() => {
        handleLogout();
      }}
    >
      <div className={props.icon}>{<SignOutIcon size={20} color="#FF0000" weight="duotone" />}</div>
      <div className={props.title}>LOGOUT</div>
    </li>
  );
};
export default Logout;

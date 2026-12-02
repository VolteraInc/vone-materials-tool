import { Route, Redirect, type RouteProps, type RouteComponentProps } from "react-router-dom";
import { useAuth } from "./AuthContext";

type PrivateRouteProps = Omit<RouteProps, "component" | "render"> & {
  render: (props: RouteComponentProps) => React.ReactNode;
};

export default function PrivateRoute({ render, ...rest }: PrivateRouteProps) {
  const { currentUser } = useAuth();

  return (
    <Route
      {...rest}
      render={(props) =>
        currentUser ? (
          render(props)
        ) : (
          <Redirect to={{ pathname: "/login", state: { from: props.location } }} />
        )
      }
    />
  );
}
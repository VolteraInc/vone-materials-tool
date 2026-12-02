import Main from "./Components/Main";
import Form from "./Components/Vone/forms/mainForm"
import { Redirect, BrowserRouter as Router, Route, Switch } from "react-router-dom";
import Login from "./Components/Authentication/Login";
import Signup from "./Components/Authentication/Signup";
import AuthProvider from "./Components/Authentication/AuthContext";
import PrivateRoute from "./Components/Authentication/PrivateRoute";
import ReactDOM from "react-dom";
import { Ink } from "@volterainc/utils-ink";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { useState, useEffect } from "react";

import InkDatabase from "./Components/V-One/index";
import Dashboard from "./Components/Dashboard/index";

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    return onAuthStateChanged(getAuth(), (user) => {
      console.log("auth state:", user ? user.email : "signed out");
    });
  }, []);

  return (
    <Router>
      <AuthProvider>
        <Switch>
          <Redirect exact from="/" to="/dashboard" />
          <PrivateRoute
            exact
            path="/vone"
            render={() => (
              <Main
                sidebarOpen={sidebarOpen}
                onSidebarToggle={() => setSidebarOpen(!sidebarOpen)}
              >
                <InkDatabase />
              </Main>
            )}
          ></PrivateRoute>
          <PrivateRoute
            exact
            path="/dashboard"
            render={() => (
              <Main
                sidebarOpen={sidebarOpen}
                onSidebarToggle={() => setSidebarOpen(!sidebarOpen)}
              >
                <Dashboard />
              </Main>
            )}
          ></PrivateRoute>
          <PrivateRoute exact path="/Form" render={(props: any) => ReactDOM.render(<Form ink={new Ink(props)} />, document.getElementById('root'))}></PrivateRoute>
          {/* <PrivateRoute exact path="/Form" element={<Form ink={new Ink(defaultValue)} />}></PrivateRoute> */}
          <Route exact path="/login" render={() => (
            <Login />
          )}></Route>
          <Route exact path="/signup" render={() => (
            <Signup />
          )}></Route>
          <Route
            render={() => (
              <Main
                notFound
                sidebarOpen={sidebarOpen}
                onSidebarToggle={() => setSidebarOpen(!sidebarOpen)}
              />
            )}
          ></Route>
        </Switch>
      </AuthProvider>
    </Router>
  );
}

export default App;

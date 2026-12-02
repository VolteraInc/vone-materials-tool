import { useState } from "react";
import { Redirect, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";
import "./Login.scss";

const ALLOWED_DOMAIN = "voltera.io";

const googlelogo =
  "https://fonts.gstatic.com/s/i/productlogos/googleg/v6/24px.svg";

export default function Login() {
  const { currentUser, googlelogin } = useAuth();
  const location = useLocation<{ from?: { pathname: string } }>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Already signed in (or just finished signing in): go where they were headed, else "/"
  if (currentUser) {
    return <Redirect to={location.state?.from?.pathname ?? "/"} />;
  }

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      await googlelogin();
    } catch (err: any) {
      if (err?.code !== "auth/popup-closed-by-user") {
        setError("Sign-in failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login">
      <section className="login__card">
        <img alt="Voltera" src="/brand_image_v2.png" height="40" width="260" />
        <h1 className="login__title">Welcome back</h1>

        <button
          className="login__button poppins-regular"
          onClick={handleGoogleSignIn}
          disabled={loading}
        >
          <img
            className="align-left"
            width="20px"
            height="18px"
            src={googlelogo}
            alt="Google Logo"
          />
          <span>{loading ? "Signing in…" : "Sign in with Google"}</span>
        </button>

        {error && (
          <p className="login__error" role="alert">
            {error}
          </p>
        )}
      </section>
    </main>
  );
}
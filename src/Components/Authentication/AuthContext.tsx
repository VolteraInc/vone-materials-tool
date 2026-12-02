import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { onAuthStateChanged, signInWithPopup, signOut, type User } from "firebase/auth";
import { auth, authGoogle } from "./Firebase";

const ALLOWED_DOMAIN = "voltera.io";

type AuthContextValue = {
  currentUser: User | null;
  googlelogin: () => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [pending, setPending] = useState(true);

  useEffect(() => {
    return onAuthStateChanged(auth, (user) => {
      if (user && !user.email?.endsWith(`@${ALLOWED_DOMAIN}`)) {
        signOut(auth);
        return; // stays pending until the signed-out event fires
      }
      setCurrentUser(user);
      setPending(false);
    });
  }, []);

  const googlelogin = async () => {
    await signInWithPopup(auth, authGoogle);
  };
  const logout = () => signOut(auth);

  if (pending) return <div>Loading...</div>;

  return (
    <AuthContext.Provider value={{ currentUser, googlelogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
import { createContext, useContext, useState, useMemo } from "react";
import * as auth from "./authServices";

const AuthContext = createContext(null);

function getInitialAuth() {
  try {
    return !!auth.getAccessToken();
  } catch {
    return false;
  }
}

export const AuthProvider = ({ children }) => {
  const [isAuth, setIsAuth] = useState(getInitialAuth);

  const value = useMemo(
    () => ({
      isAuth,
      handleLogin: async (u, p) => {
        const ok = await auth.login(u, p);
        setIsAuth(ok);
        return ok;
      },
      handleLogout: () => {
        auth.logout();
        setIsAuth(false);
      },
    }),
    [isAuth]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

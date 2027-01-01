import React, { createContext, useCallback, useEffect, useMemo, useState } from "react";
import axiosInstance from "../utils/axiosInstance";
import { API_PATHS } from "../utils/apiPaths";

export const UserContext = createContext(null);

const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  // only "loading" when there is a token to validate
  const [loading, setLoading] = useState(() => !!localStorage.getItem("token"));

  const updateUser = useCallback((userData) => setUser(userData), []);

  const clearUser = useCallback(() => setUser(null), []);

  const login = useCallback((token, userData) => {
    localStorage.setItem("token", token);
    setUser(userData);
    setLoading(false);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    setUser(null);
  }, []);

  // restore the session on first load
  useEffect(() => {
    if (!localStorage.getItem("token")) return;
    let active = true;
    axiosInstance
      .get(API_PATHS.AUTH.GET_USER_INFO)
      .then((res) => active && setUser(res.data?.user ?? null))
      .catch(() => {
        if (!active) return;
        localStorage.removeItem("token");
        setUser(null);
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  // the axios interceptor fires this when the API rejects the token
  useEffect(() => {
    const onLogout = () => setUser(null);
    window.addEventListener("auth:logout", onLogout);
    return () => window.removeEventListener("auth:logout", onLogout);
  }, []);

  const value = useMemo(
    () => ({ user, loading, updateUser, clearUser, login, logout }),
    [user, loading, updateUser, clearUser, login, logout]
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

export default UserProvider;

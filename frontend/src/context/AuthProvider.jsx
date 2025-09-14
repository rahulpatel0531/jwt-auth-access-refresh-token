

import React, { createContext, useContext, useEffect, useState } from 'react';
import api, { setAccessToken, setOnAuthFailure } from '../api/axios';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null); // user object or null
  const [loading, setLoading] = useState(true); // initial loading while we try refresh
  const navigate = useNavigate();

  // central logout function
  const logout = async () => {
    try {
      // ask backend to clear refresh cookie
      await api.post("/logout");
    } catch (err) {
      // ignore network errors on logout
    } finally {
      setAccessToken(null);
      setUser(null);
      navigate("/login", { replace: true });
    }
  };

  // allow axios module to call this when refresh fails
  useEffect(() => {
    setOnAuthFailure(() => logout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // try to refresh on app load (if refresh cookie exists on server)
  useEffect(() => {
    const init = async () => {
      try {
        setLoading(true);
        const res = await api.post("/refresh");
        const token = res.data?.accessToken || res.data?.token;
        const profile = res.data?.user || (await api.get("/profile")).data;
        if (token) {
          setAccessToken(token);
          setUser(profile ?? null);
        }
      } catch (err) {
        // no session, ignore
        setAccessToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  // login function
  const login = async ( formdata ) => {
    const res = await api.post("/login", formdata);
    console.log('res.data?', res.data)
    const token = await res.data?.accessToken;
    console.log('token', token)
    const profile = res.data?.user ?? (await api.get("/profile")).data;
    if (!token) throw new Error("No access token from login response");
    setAccessToken(token);
    setUser(profile ?? null);
    return profile;
  };

  // register function
  const register = async (formdata) => {
    console.log('formdata', formdata)
    const res = await api.post("/register", formdata);
    console.log('res_______', res)
    // depending on backend you may auto-login: if response has token, reuse it
    const token = res.data?.accessToken || res.data?.token;
    if (token) {
      setAccessToken(token);
      setUser(res.data?.user ?? null);
    }
    return res.data;
  };

  // fetch profile on demand
  const fetchProfile = async () => {
    const res = await api.get("/profile");
    console.log()
    setUser(res.data);
    return res.data;
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, fetchProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// hook to use auth
export const useAuth = () => useContext(AuthContext);

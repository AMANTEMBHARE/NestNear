'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, refreshSession, setAccessToken } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  const hydrate = useCallback(async () => {
    try {
      const data = await refreshSession();
      if (data?.user) setUser(data.user);
      else setUser(null);
    } catch {
      setUser(null);
      setAccessToken(null);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const login = async (email, password) => {
    const json = await api(
      '/auth/login',
      { method: 'POST', body: { email, password }, retry: false }
    );
    setAccessToken(json.data.accessToken);
    setUser(json.data.user);
    return json.data.user;
  };

  const register = async (payload) => {
    const json = await api('/auth/register', { method: 'POST', body: payload, retry: false });
    setAccessToken(json.data.accessToken);
    setUser(json.data.user);
    return json.data.user;
  };

  const logout = async () => {
    try {
      await api('/auth/logout', { method: 'POST' });
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  };

  const refreshUser = async () => {
    const json = await api('/auth/me');
    setUser(json.data);
    return json.data;
  };

  const value = useMemo(
    () => ({ user, ready, login, register, logout, refreshUser, setUser }),
    [user, ready]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

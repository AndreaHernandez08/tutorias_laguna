import { createContext, useContext, useEffect, useState } from 'react';
import * as api from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [cargando, setCargando] = useState(true);

  // Al abrir la app, si hay token guardado, recupera el usuario
  useEffect(() => {
    if (!api.tokenStorage.get()) {
      setCargando(false);
      return;
    }
    api
      .getMe()
      .then((u) => setUser(u))
      .catch(() => api.tokenStorage.clear())
      .finally(() => setCargando(false));
  }, []);

  const guardarSesion = ({ token, user }) => {
    api.tokenStorage.set(token);
    setUser(user);
    return user;
  };

  const value = {
    user,
    cargando,
    isAdmin: user?.rol === 'admin',
    login: async (email, password) => guardarSesion(await api.login(email, password)),
    register: async (nombre, email, password) => guardarSesion(await api.register(nombre, email, password)),
    logout: () => {
      api.tokenStorage.clear();
      setUser(null);
    }
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

import { createContext, useCallback, useEffect, useState } from 'react';
import { authApi } from '../services/cinebookApi';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('cinebook_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('cinebook_token'));
  const [loading, setLoading] = useState(false);

  const persistSession = useCallback((authData) => {
    const userObj = {
      userId: authData.userId,
      fullName: authData.fullName,
      email: authData.email,
      phone: authData.phone,
      roles: authData.roles || [],
    };
    localStorage.setItem('cinebook_token', authData.token);
    localStorage.setItem('cinebook_user', JSON.stringify(userObj));
    setToken(authData.token);
    setUser(userObj);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('cinebook_token');
    localStorage.removeItem('cinebook_user');
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => logout();
    window.addEventListener('cinebook:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('cinebook:unauthorized', handleUnauthorized);
  }, [logout]);

  const login = useCallback(
    async (credentials) => {
      setLoading(true);
      try {
        const data = await authApi.login(credentials);
        persistSession(data);
        return data;
      } finally {
        setLoading(false);
      }
    },
    [persistSession]
  );

  const register = useCallback(
    async (payload) => {
      setLoading(true);
      try {
        const data = await authApi.register(payload);
        persistSession(data);
        return data;
      } finally {
        setLoading(false);
      }
    },
    [persistSession]
  );

  const refreshProfile = useCallback(async () => {
    if (!token) return null;
    const profile = await authApi.getProfile();
    const updatedUser = {
      userId: profile.id,
      fullName: profile.fullName,
      email: profile.email,
      phone: profile.phone,
      roles: profile.roles || [],
    };
    localStorage.setItem('cinebook_user', JSON.stringify(updatedUser));
    setUser(updatedUser);
    return profile;
  }, [token]);

  const isAuthenticated = Boolean(token && user);
  const isAdmin = Boolean(user?.roles?.includes('ROLE_ADMIN'));

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated,
        isAdmin,
        login,
        register,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

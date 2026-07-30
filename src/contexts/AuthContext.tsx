import {
  ReactNode,
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState
} from 'react';

import {
  AuthUser,
  CurrentUser,
  getCurrentUser,
  getStoredUser,
  logout as clearAuthSession
} from '../lib/authApi';

import {
  getAccessToken
} from '../lib/apiClient';

type AuthContextValue = {
  user: AuthUser | CurrentUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  refreshSession: () => Promise<void>;
  signOut: () => void;
};

const AuthContext =
  createContext<AuthContextValue | null>(
    null
  );

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({
  children
}: AuthProviderProps) {
  const [
    user,
    setUser
  ] = useState<AuthUser | CurrentUser | null>(
    () => getStoredUser()
  );

  const [
    isLoading,
    setIsLoading
  ] = useState(true);

  async function refreshSession():
  Promise<void> {
    const token =
      getAccessToken();

    if (!token) {
      setUser(null);
      setIsLoading(false);

      return;
    }

    setIsLoading(true);

    try {
      const currentUser =
        await getCurrentUser();

      setUser(
        currentUser
      );
    }
    catch {
      setUser(null);
    }
    finally {
      setIsLoading(false);
    }
  }

  function signOut(): void {
    clearAuthSession();
    setUser(null);
  }

  useEffect(() => {
    void refreshSession();
  }, []);

  const value =
    useMemo<AuthContextValue>(
      () => ({
        user,

        isAuthenticated:
          Boolean(user),

        isLoading,

        refreshSession,

        signOut
      }),
      [
        user,
        isLoading
      ]
    );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth():
AuthContextValue {
  const context =
    useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth phải được sử dụng bên trong AuthProvider.'
    );
  }

  return context;
}

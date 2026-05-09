import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { clearAuthStorage } from '@/lib/storage';

interface AuthState {
  isAuthenticated: boolean;
  userId: string;
  userName: string;
  userEmail: string;
  authProvider: string;
}

interface AuthContextType extends AuthState {
  signIn: (email: string, name: string) => void;
  signOut: () => void;
  updateProfile: (name: string, email: string) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(() => ({
    isAuthenticated: localStorage.getItem('isAuthenticated') === 'true',
    userId: localStorage.getItem('userId') || '',
    userName: localStorage.getItem('userName') || '',
    userEmail: localStorage.getItem('userEmail') || '',
    authProvider: localStorage.getItem('authProvider') || '',
  }));

  const navigate = useNavigate();

  const signIn = useCallback((email: string, name: string) => {
    const userId = localStorage.getItem('userId') || `user_${Date.now()}`;
    if (!localStorage.getItem('userRole')) localStorage.setItem('userRole', 'free');
    const provider = localStorage.getItem('authProvider') || 'email';
    localStorage.setItem('isAuthenticated', 'true');
    localStorage.setItem('userId', userId);
    localStorage.setItem('userName', name);
    localStorage.setItem('userEmail', email);
    setState({ isAuthenticated: true, userId, userName: name, userEmail: email, authProvider: provider });
  }, []);

  const signOut = useCallback(() => {
    clearAuthStorage();
    setState({ isAuthenticated: false, userId: '', userName: '', userEmail: '', authProvider: '' });
    navigate('/auth/sign-in');
  }, [navigate]);

  const updateProfile = useCallback((name: string, email: string) => {
    localStorage.setItem('userName', name);
    localStorage.setItem('userEmail', email);
    setState(prev => ({ ...prev, userName: name, userEmail: email }));
  }, []);

  useEffect(() => {
    if (state.isAuthenticated) {
      localStorage.setItem('isAuthenticated', 'true');
    }
  }, [state.isAuthenticated]);

  return (
    <AuthContext.Provider value={{ ...state, signIn, signOut, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

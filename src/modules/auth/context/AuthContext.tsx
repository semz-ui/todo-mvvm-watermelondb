import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { authService, AuthResult, TokenResult } from '../service/authService';
import { tokenStorage } from '../service/tokenStorage';
import { RegisterInput, LoginInput, VerifyOtpInput } from '../../../core/graphql/types';
import { useAuthStore } from '../store/useAuthStore';

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

interface AuthContextValue {
  status: AuthStatus;
  isAuthenticated: boolean;
  isLoading: boolean;
  verificationToken: string | null;
  error: string | null;
  register: (input: RegisterInput) => Promise<AuthResult>;
  login: (input: LoginInput) => Promise<AuthResult>;
  verifyOtp: (otp: string) => Promise<TokenResult>;
  logout: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [verificationToken, setVerificationToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendingUserInfo, setPendingUserInfo] = useState<{ phoneNumber: string; countryCode: string } | null>(null);
  const { setUser, clearUser } = useAuthStore();

  // Check auth status on mount
  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const hasTokens = await tokenStorage.hasTokens();
      setStatus(hasTokens ? 'authenticated' : 'unauthenticated');
    } catch {
      setStatus('unauthenticated');
    }
  };

  const register = useCallback(async (input: RegisterInput): Promise<AuthResult> => {
    setError(null);
    const result = await authService.register(input);

    if (result.success && result.verificationToken) {
      setVerificationToken(result.verificationToken);
      setPendingUserInfo({ phoneNumber: input.phoneNumber, countryCode: input.countryCode });
    } else if (!result.success) {
      setError(result.message || 'Registration failed');
    }

    return result;
  }, []);

  const login = useCallback(async (input: LoginInput): Promise<AuthResult> => {
    setError(null);
    const result = await authService.login(input);

    if (result.success && result.verificationToken) {
      setVerificationToken(result.verificationToken);
      setPendingUserInfo({ phoneNumber: input.phoneNumber, countryCode: input.countryCode });
    } else if (!result.success) {
      setError(result.message || 'Login failed');
    }

    return result;
  }, []);

  const verifyOtp = useCallback(async (otp: string): Promise<TokenResult> => {
    setError(null);

    if (!verificationToken) {
      const errorResult = { success: false, error: 'No verification token' };
      setError(errorResult.error);
      return errorResult;
    }

    const result = await authService.verifyOtp({
      otp,
      verificationToken,
    });

    if (result.success) {
      setVerificationToken(null);
      if (pendingUserInfo) {
        setUser(pendingUserInfo);
        setPendingUserInfo(null);
      }
      setStatus('authenticated');
    } else {
      setError(result.error || 'OTP verification failed');
    }

    return result;
  }, [verificationToken, pendingUserInfo, setUser]);

  const logout = useCallback(async () => {
    await authService.logout();
    clearUser();
    setVerificationToken(null);
    setError(null);
    setStatus('unauthenticated');
  }, [clearUser]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value: AuthContextValue = {
    status,
    isAuthenticated: status === 'authenticated',
    isLoading: status === 'loading',
    verificationToken,
    error,
    register,
    login,
    verifyOtp,
    logout,
    clearError,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

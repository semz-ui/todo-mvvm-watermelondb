import { apolloClient } from '../../../core/graphql/client';
import { REGISTER, LOGIN, VERIFY_OTP, REFRESH_TOKENS } from '../../../core/graphql/authOperations';
import {
  RegisterMutation,
  LoginMutation,
  VerifyOtpMutation,
  RefreshTokensMutation,
  RegisterInput,
  LoginInput,
  VerifyOtpInput,
} from '../../../core/graphql/types';
import { tokenStorage, AuthTokens } from './tokenStorage';

export interface AuthResult {
  success: boolean;
  message?: string;
  verificationToken?: string;
  requiresVerification?: boolean;
}

export interface TokenResult {
  success: boolean;
  tokens?: AuthTokens;
  error?: string;
}

class AuthService {
  private static instance: AuthService;

  private constructor() {}

  static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  async register(input: RegisterInput): Promise<AuthResult> {
    try {
      const { data } = await apolloClient.mutate<RegisterMutation>({
        mutation: REGISTER,
        variables: { input },
      });

      if (data?.register) {
        return {
          success: true,
          message: data.register.message,
          verificationToken: data.register.verificationToken,
        };
      }

      return { success: false, message: 'Registration failed' };
    } catch (error) {
      console.error('[AuthService] Register error:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Registration failed',
      };
    }
  }

  async login(input: LoginInput): Promise<AuthResult> {
    try {
      const { data } = await apolloClient.mutate<LoginMutation>({
        mutation: LOGIN,
        variables: { input },
      });

      if (data?.login) {
        return {
          success: true,
          message: data.login.message,
          verificationToken: data.login.verificationToken,
          requiresVerification: data.login.requiresVerification,
        };
      }

      return { success: false, message: 'Login failed' };
    } catch (error) {
      console.error('[AuthService] Login error:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Login failed',
      };
    }
  }

  async verifyOtp(input: VerifyOtpInput): Promise<TokenResult> {
    try {
      const { data } = await apolloClient.mutate<VerifyOtpMutation>({
        mutation: VERIFY_OTP,
        variables: { input },
      });

      if (data?.verifyOtp) {
        const tokens: AuthTokens = {
          accessToken: data.verifyOtp.accessToken,
          refreshToken: data.verifyOtp.refreshToken,
        };

        await tokenStorage.setTokens(tokens);

        return { success: true, tokens };
      }

      return { success: false, error: 'OTP verification failed' };
    } catch (error) {
      console.error('[AuthService] Verify OTP error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'OTP verification failed',
      };
    }
  }

  async refreshTokens(): Promise<TokenResult> {
    try {
      const currentRefreshToken = await tokenStorage.getRefreshToken();

      if (!currentRefreshToken) {
        return { success: false, error: 'No refresh token available' };
      }

      const { data } = await apolloClient.mutate<RefreshTokensMutation>({
        mutation: REFRESH_TOKENS,
        variables: { input: { refreshToken: currentRefreshToken } },
      });

      if (data?.refreshTokens) {
        const tokens: AuthTokens = {
          accessToken: data.refreshTokens.accessToken,
          refreshToken: data.refreshTokens.refreshToken,
        };

        await tokenStorage.setTokens(tokens);

        return { success: true, tokens };
      }

      return { success: false, error: 'Token refresh failed' };
    } catch (error) {
      console.error('[AuthService] Refresh tokens error:', error);
      await this.logout(); // Clear invalid tokens
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Token refresh failed',
      };
    }
  }

  async logout(): Promise<void> {
    await tokenStorage.clearTokens();
    // Clear Apollo cache on logout
    await apolloClient.clearStore();
  }

  async isAuthenticated(): Promise<boolean> {
    return tokenStorage.hasTokens();
  }

  async getAccessToken(): Promise<string | null> {
    return tokenStorage.getAccessToken();
  }
}

export const authService = AuthService.getInstance();

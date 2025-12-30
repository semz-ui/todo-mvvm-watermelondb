import { gql } from '@apollo/client';

// Mutations
export const REGISTER = gql`
  mutation Register($input: RegisterInput!) {
    register(input: $input) {
      message
      verificationToken
    }
  }
`;

export const LOGIN = gql`
  mutation Login($input: LoginInput!) {
    login(input: $input) {
      message
      requiresVerification
      verificationToken
    }
  }
`;

export const VERIFY_OTP = gql`
  mutation VerifyOtp($input: VerifyOtpInput!) {
    verifyOtp(input: $input) {
      accessToken
      refreshToken
    }
  }
`;

export const REFRESH_TOKENS = gql`
  mutation RefreshTokens($input: RefreshTokenInput!) {
    refreshTokens(input: $input) {
      accessToken
      refreshToken
    }
  }
`;

// Queries
export const AUTH_HEALTH = gql`
  query AuthHealth {
    authHealth
  }
`;

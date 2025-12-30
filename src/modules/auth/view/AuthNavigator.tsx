import React, { useState } from 'react';
import { LoginScreen } from './LoginScreen';
import { RegisterScreen } from './RegisterScreen';
import { OtpScreen } from './OtpScreen';

type AuthScreen = 'login' | 'register' | 'otp';

export function AuthNavigator() {
  const [currentScreen, setCurrentScreen] = useState<AuthScreen>('login');

  switch (currentScreen) {
    case 'login':
      return (
        <LoginScreen
          onSwitchToRegister={() => setCurrentScreen('register')}
          onOtpRequired={() => setCurrentScreen('otp')}
        />
      );
    case 'register':
      return (
        <RegisterScreen
          onSwitchToLogin={() => setCurrentScreen('login')}
          onOtpRequired={() => setCurrentScreen('otp')}
        />
      );
    case 'otp':
      return <OtpScreen onBack={() => setCurrentScreen('login')} />;
    default:
      return null;
  }
}

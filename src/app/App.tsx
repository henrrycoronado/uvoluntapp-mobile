import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { sessionManager, setupApi } from '../shared/api';
import { SessionProvider } from '../shared/session/SessionProvider';
import { ThemeProvider, useTheme } from '../ui';
import { RootNavigator } from './navigation/RootNavigator';

setupApi();

function ThemedStatusBar() {
  const { mode } = useTheme();
  return (
    <StatusBar barStyle={mode === 'dark' ? 'light-content' : 'dark-content'} />
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ThemedStatusBar />
        <SessionProvider manager={sessionManager}>
          <RootNavigator />
        </SessionProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

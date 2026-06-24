import { useEffect } from 'react';
import * as SplashScreen from 'expo-splash-screen';
import AppNavigator from './app/navigation/AppNavigator';

SplashScreen.preventAutoHideAsync();
SplashScreen.setOptions({
  duration: 500,
  fade: true,
});

export default function App() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return <AppNavigator />;
}

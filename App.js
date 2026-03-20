import React from 'react';
import { LogBox } from 'react-native';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import auth from '@react-native-firebase/auth';

import { store, persistor } from './src/store';
import AppNavigator from './src/navigation/AppNavigator';
import LoadingOverlay from './src/components/common/LoadingOverlay';

// Configure Google Sign-In
GoogleSignin.configure({
  webClientId: '1052464703808-33namqv40jep1rk4jralkn421vo4hc3i.apps.googleusercontent.com',
});


// Disable Play Integrity check for debug builds (phone auth won't work without this)
// if (__DEV__) {
//   auth().settings.appVerificationDisabledForTesting = true;
// }


// Bypass Play Integrity check for phone auth (debug + release dono)
auth().settings.appVerificationDisabledForTesting = true;

// Suppress known warnings
LogBox.ignoreLogs([
  'Non-serializable values were found in the navigation state',
  'Setting a timer for a long period of time',
]);

const App = () => {
  return (
    <Provider store={store}>
      <PersistGate loading={<LoadingOverlay visible message="Loading..." />} persistor={persistor}>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <SafeAreaProvider>
            <AppNavigator />
            <Toast />
          </SafeAreaProvider>
        </GestureHandlerRootView>
      </PersistGate>
    </Provider>
  );
};

export default App;

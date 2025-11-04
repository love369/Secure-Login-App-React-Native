import React, { useEffect } from 'react';
import { View, Text, LogBox ,StyleSheet} from 'react-native';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { AuthProvider } from './src/state/AuthContext';
import AppNavigator from './src/navigation/AppNavigator';
import { configureGoogleSignIn } from './src/config/googleConfig';
LogBox.ignoreLogs(['new NativeEventEmitter']);



const App = () => {
  useEffect(() => {
    console.log('🚀 Initializing Google Sign-In Configuration...');
    configureGoogleSignIn();

   
    setTimeout(async () => {
      try {
        const cfg = await GoogleSignin.getCurrentConfiguration?.();
        console.log('✅ Google Signin Configuration at runtime:', cfg);
      } catch (error) {
        console.error('⚠️ Error fetching Google Signin configuration:', error);
      }
    }, 1500);

    console.log('✅ Google Signin configured (via App initialization)');
  }, []);

  console.log('🧭 App Component Rendered');

  return (
    <AuthProvider>
      <View style={{ flex: 1 }}>
        <Text
          style={{
            textAlign: 'center',
            marginTop: 50,
            fontSize: 18,
            fontWeight: '600',
            color: '#333',
          }}
        >
          🔐 Secure Login App
        </Text>

        
        <AppNavigator />
      </View>
    </AuthProvider>
  );
};



export default App;
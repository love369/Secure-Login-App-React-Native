// src/screens/LoginScreen.tsx
import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
  Platform,
  NativeModules,
  Image,
} from 'react-native';
import { GoogleSignin, User } from '@react-native-google-signin/google-signin';
import { isValidEmail, isValidPhone } from '../utils/validators';
import { sendOtp as sendOtpApi } from '../api/mockAuth';
import { AuthContext } from '../state/AuthContext';
import { saveUser, getUser, clearUser } from '../utils/storage';

const LoginScreen: React.FC<any> = ({ navigation }) => {
  const [mode, setMode] = useState<'email' | 'phone'>('email');
  const [identifier, setIdentifier] = useState('');
  const [loading, setLoading] = useState(false);
  const [userInfo, setUserInfo] = useState<User | null>(null);
  const { dispatch } = useContext(AuthContext);

  // 🧠 Load saved Google user on mount
  useEffect(() => {
    const loadUser = async () => {
      console.log('📦 Checking for saved user...');
      const savedUser = await getUser();
      if (savedUser) {
        console.log('👤 Loaded saved user from storage:', savedUser.user?.email);
        setUserInfo(savedUser);
      } else {
        console.log('🗃️ No saved user found.');
      }
    };
    loadUser();
  }, []);

  // 🔐 Handle Google Sign-in
  const handleGoogleSignIn = async () => {
    try {
      console.log('📱 Package Name:', NativeModules?.RNDeviceInfo?.bundleId || 'com.secureloginappv2');
      console.log('🧠 Platform:', Platform.OS);

      console.log('🔍 Checking Google Play Services...');
      const hasPlayServices = await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      console.log('✅ Play Services Available:', hasPlayServices);

      console.log('⚙️ Getting current Google Signin configuration...');
      const config = GoogleSignin.getCurrentConfiguration && (await GoogleSignin.getCurrentConfiguration());
      console.log('➡️ Config Details:', config);

      console.log('🚀 Starting Google Sign-In flow...');
      const user = await GoogleSignin.signIn();

      console.log('✅ Google Sign-In Success!');
      console.log('👤 User Info:', JSON.stringify(user, null, 2));

      await saveUser(user);
      setUserInfo(user);
      console.log('💾 User saved successfully in local storage!');

      // Update global auth context
      dispatch({
        type: 'LOGIN',
        payload: {
          user: {
            id: user.user.id,
            name: user.user.name,
            email: user.user.email,
            provider: 'google',
          },
          token: user.idToken || 'google-mock-token',
        },
      });
    } catch (error) {
      console.error('❌ Google Signin Error:', error);
      console.log('🧩 Error Message:', error?.message);
      console.log('📦 Error Code:', error?.code);
      console.log('🧱 Full Error Object:', JSON.stringify(error, Object.getOwnPropertyNames(error), 2));

      Alert.alert('Sign-In Failed', error?.message || 'Unknown error occurred.');
    }
  };

  // 🚪 Logout
  const handleLogout = async () => {
    try {
      console.log('🔒 Logging out user...');
      await GoogleSignin.signOut();
      await clearUser();
      setUserInfo(null);
      console.log('👋 Logged out successfully.');
    } catch (error) {
      console.error('Logout Error:', error);
    }
  };

  // ✉️ OTP sending logic
  const onSendOtp = async () => {
    const id = identifier.trim();
    if (!id) return Alert.alert('Error', 'Please enter email or phone');
    if (mode === 'email' && !isValidEmail(id)) return Alert.alert('Error', 'Enter a valid email');
    if (mode === 'phone' && !isValidPhone(id))
      return Alert.alert('Error', 'Enter a valid phone (+countrycode...)');

    setLoading(true);
    console.log('[LoginScreen] Sending OTP to', id);
    const res = await sendOtpApi(id);
    setLoading(false);
    if (!res.success) {
      Alert.alert('Error', res.error || 'Failed to send OTP');
      return;
    }

    console.log('[LoginScreen] OTP sent successfully (dev only):', res.otp);
    navigation.navigate('OtpInput', { identifier: id });
  };

  console.log('🧭 LoginScreen Rendered - User:', userInfo ? 'Logged In' : 'Logged Out');

  return (
    <View style={styles.container}>
      {userInfo ? (
        <>
          <Image
            source={{
              uri: userInfo?.user?.photo || 'https://cdn-icons-png.flaticon.com/512/149/149071.png',
            }}
            style={styles.image}
          />
          <Text style={styles.text}>Welcome, {userInfo?.user?.name}</Text>
          <Text style={styles.email}>{userInfo?.user?.email}</Text>

          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <Text style={styles.heading}>Welcome to Secure Login</Text>

          {/* Toggle between email/phone */}
          <View style={styles.pillRow}>
            <TouchableOpacity
              style={[styles.pill, mode === 'email' && styles.pillActive]}
              onPress={() => setMode('email')}
            >
              <Text style={mode === 'email' ? styles.pillTextActive : styles.pillText}>Email</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.pill, mode === 'phone' && styles.pillActive]}
              onPress={() => setMode('phone')}
            >
              <Text style={mode === 'phone' ? styles.pillTextActive : styles.pillText}>Phone</Text>
            </TouchableOpacity>
          </View>

          <TextInput
            placeholder={mode === 'email' ? 'you@example.com' : '+911234567890'}
            keyboardType={mode === 'email' ? 'email-address' : 'phone-pad'}
            autoCapitalize="none"
            style={styles.input}
            value={identifier}
            onChangeText={setIdentifier}
            accessible
            accessibilityLabel="identifier-input"
          />

          <TouchableOpacity style={styles.button} onPress={onSendOtp} disabled={loading}>
            <Text style={styles.buttonText}>{loading ? 'Sending...' : 'Send OTP'}</Text>
          </TouchableOpacity>

          <Text style={{ marginVertical: 10 }}>OR</Text>

          <TouchableOpacity style={styles.googleBtn} onPress={handleGoogleSignIn}>
            <Text style={{ color: '#fff', fontWeight: '600' }}>Continue with Google</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  heading: { fontSize: 22, fontWeight: '700', marginBottom: 20 },
  pillRow: { flexDirection: 'row', marginBottom: 12 },
  pill: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1, borderColor: '#ddd', marginHorizontal: 6 },
  pillActive: { backgroundColor: '#007aff', borderColor: '#007aff' },
  pillText: { color: '#333' },
  pillTextActive: { color: '#fff' },
  input: { width: '100%', borderWidth: 1, borderColor: '#ddd', padding: 12, borderRadius: 8, marginBottom: 12 },
  button: { width: '100%', backgroundColor: '#007aff', padding: 12, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '600' },
  googleBtn: { width: '100%', backgroundColor: '#0f7aeb', padding: 12, borderRadius: 8, alignItems: 'center' },
  image: { width: 80, height: 80, borderRadius: 40, marginBottom: 10 },
  text: { fontSize: 22, fontWeight: '600', color: '#333' },
  email: { fontSize: 16, color: '#888' },
  logoutButton: { marginTop: 20, backgroundColor: '#e53935', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 10 },
  logoutText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});

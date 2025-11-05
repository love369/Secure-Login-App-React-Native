// src/screens/OtpInputScreen.tsx
import React, { useState, useEffect, useRef, useContext } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  Alert, 
  Platform 
} from 'react-native';
import { verifyOtp, sendOtp as sendOtpApi } from '../api/mockAuth';
import { AuthContext } from '../state/AuthContext';
import { saveAuth } from '../utils/storage';
import RNOtpVerify from 'react-native-otp-verify';

const OtpInputScreen: React.FC<any> = ({ route, navigation }) => {
  const identifier: string = route?.params?.identifier;
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const inputs = useRef<Array<TextInput | null>>([]);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const { dispatch } = useContext(AuthContext);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    startTimer();
    inputs.current[0]?.focus();

    if (Platform.OS === 'android') {
      startListeningForOtp();
    }

    return () => {
      clearInterval(timerRef.current);
      if (Platform.OS === 'android') {
        RNOtpVerify.removeListener();
      }
    };
  }, []);

  // 🧠 Auto-Read OTP using react-native-otp-verify
  const startListeningForOtp = async () => {
    try {
      await RNOtpVerify.getOtp();
      RNOtpVerify.addListener((message) => {
        if (message) {
          const code = message.match(/\d{6}/)?.[0];
          if (code) {
            console.log('📩 Auto-read OTP:', code);
            const digits = code.split('');
            setOtp(digits);
            RNOtpVerify.removeListener();

            // ✅ Automatically verify after auto-fill
            setTimeout(() => {
              onVerifyAuto(code);
            }, 500);
          }
        }
      });
    } catch (error) {
      console.warn('OTP Auto-read failed:', error);
    }
  };

  const startTimer = () => {
    setSecondsLeft(60);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(timerRef.current);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
  };

  const onChange = (val: string, idx: number) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp];
    next[idx] = val;
    setOtp(next);
    if (val && idx < 5) inputs.current[idx + 1]?.focus();
    if (!val && idx > 0) inputs.current[idx - 1]?.focus();
  };

  const onResend = async () => {
    if (secondsLeft > 0) return;
    setSending(true);
    const res = await sendOtpApi(identifier);
    setSending(false);
    if (!res.success) {
      Alert.alert('Error', res.error || 'Failed to resend OTP');
      return;
    }
    console.log('[OtpInputScreen] Resent otp (dev):', res.otp);
    startTimer();
  };

  const onVerify = async () => {
    const code = otp.join('');
    if (code.length !== 6) return Alert.alert('Error', 'Enter 6-digit OTP');
    await onVerifyAuto(code);
  };

  // ✅ Reusable verify function (auto + manual both)
  const onVerifyAuto = async (code: string) => {
    try {
      setVerifying(true);
      const res = await verifyOtp(identifier, code);
      setVerifying(false);

      if (!res.success) {
        Alert.alert('Error', res.error || 'Invalid OTP');
        return;
      }

      const token = res.token as string;
      const user = res.user;
      await saveAuth(token, user);
      dispatch({ type: 'LOGIN', payload: { user: { ...user, provider: 'otp' }, token } });

      // ✅ Auto redirect to Home
      navigation.reset({ index: 0, routes: [{ name: 'Home' }] });
    } catch (err) {
      console.error('Verify failed:', err);
      Alert.alert('Error', 'Something went wrong while verifying OTP.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Enter OTP sent to</Text>
      <Text style={styles.subtitle}>{identifier}</Text>

      <View style={styles.otpRow}>
        {otp.map((v, i) => (
          <TextInput
            key={i}
            ref={(r) => (inputs.current[i] = r)}
            value={v}
            onChangeText={(t) => onChange(t, i)}
            keyboardType="number-pad"
            maxLength={1}
            style={styles.otpInput}
            textAlign="center"
          />
        ))}
      </View>

      <TouchableOpacity
        style={[styles.verifyBtn, { opacity: verifying ? 0.6 : 1 }]}
        onPress={onVerify}
        disabled={verifying}
      >
        <Text style={styles.verifyText}>{verifying ? 'Verifying...' : 'Verify OTP'}</Text>
      </TouchableOpacity>

      <View style={{ flexDirection: 'row', marginTop: 12, alignItems: 'center' }}>
        <Text>{secondsLeft > 0 ? `Resend in ${secondsLeft}s` : 'Didn’t receive the code?'}</Text>
        <TouchableOpacity
          onPress={onResend}
          disabled={secondsLeft > 0 || sending}
          style={{ marginLeft: 10 }}
        >
          <Text style={{ color: secondsLeft === 0 ? '#007aff' : '#aaa' }}>
            {sending ? 'Resending...' : 'Resend'}
          </Text>
        </TouchableOpacity>
      </View>

      {Platform.OS === 'ios' && (
        <Text style={{ marginTop: 15, fontSize: 12, color: '#888' }}>
          *Auto-read not supported on iOS, please enter manually.
        </Text>
      )}
    </View>
  );
};

export default OtpInputScreen;

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  title: { fontSize: 18, fontWeight: '600' },
  subtitle: { marginTop: 6, color: '#666' },
  otpRow: { flexDirection: 'row', marginTop: 20 },
  otpInput: {
    width: 44,
    height: 56,
    borderWidth: 1,
    borderColor: '#ddd',
    marginHorizontal: 6,
    fontSize: 24,
    borderRadius: 8,
    color: '#000',
  },
  verifyBtn: {
    marginTop: 20,
    backgroundColor: '#007aff',
    paddingHorizontal: 36,
    paddingVertical: 10,
    borderRadius: 8,
  },
  verifyText: { color: '#fff', fontWeight: '600' },
});

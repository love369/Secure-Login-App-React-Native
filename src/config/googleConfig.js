import { GoogleSignin } from '@react-native-google-signin/google-signin';

export const configureGoogleSignIn = () => {
  console.log('⚙️ Configuring Google Sign-In...');
  GoogleSignin.configure({
    webClientId: '1010811397193-42e8jniht0084gn05e3ave6r33v45.apps.googleusercontent.com',
    offlineAccess: true,
  });
};

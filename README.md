# 🔐 Secure Login App

> A modern React Native app with Google Sign-In, OTP Authentication, and Firebase integration.  
> Built for both **Android** and **iOS**, using a clean modular architecture and Context-based Auth Flow.

<p align="center">
<img src="./assets/img2.png" width="250" alt="OTP Screen" />
 <img src="./assets/img3.png" width="250" alt="Home Screen" />
  <img src="./assets/img1.png" width="250" alt="Login Screen" />
  <img src="./assets/img4.png" width="250" alt="Home Screen" />
  <img src="./assets/img5.png" width="250" alt="Home Screen" />
</p>

<p align="center">
  <b>🔐 Login Screen</b> &nbsp;&nbsp;&nbsp;&nbsp;
  <b>📩 OTP Verification</b> &nbsp;&nbsp;&nbsp;&nbsp;
  <b>🏠 Home Dashboard</b>
</p>

---

## ✨ Features

- 🔑 **Google Sign-In** (via `@react-native-google-signin/google-signin`)
- 📱 **OTP Authentication Screen**
- 🔥 **Firebase Integration** (for OTP & Google auth)
- ⚙️ **React Navigation v6**
- 💾 **Auth Context for global state management**
- 🎨 **Beautiful UI with custom themes**
- 🌐 API-ready architecture

---

## 🧭 Folder Structure

📦 your-app/
┣ 📂 src/
┃ ┣ 📂 config/ # Google & Firebase configs
┃ ┣ 📂 navigation/ # AppNavigator setup
┃ ┣ 📂 screens/ # Login, OTP, Home etc.
┃ ┣ 📂 state/ # AuthContext and Providers
┃ ┗ 📂 utils/ # Helpers and constants
┣ 📜 App.tsx # App entry point
┣ 📜 package.json
┗ 📜 README.md



---

## 🚀 Getting Started

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/yourusername/secure-login-app.git
cd secure-login-app


npm install
# or
yarn install


manifestPlaceholders = [
    appAuthRedirectScheme: 'com.googleusercontent.apps.YOUR_WEB_CLIENT_ID'
]


cd ios
pod install
cd ..
npx react-native run-ios

TESTING OTP
123456


HOW TO RUN APPLICATION
npx react-native run-android
# or
npx react-native run-ios

// src/screens/HomeScreen.tsx
import React, { useContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { AuthContext } from '../state/AuthContext';
import { clearAuth } from '../utils/storage';

const HomeScreen: React.FC = () => {
  const { state, dispatch } = useContext(AuthContext);
  const user = state.user;

  const onLogout = async () => {
    try {
      await clearAuth();
      dispatch({ type: 'LOGOUT' });
      console.log('✅ User logged out successfully');
    } catch (err) {
      console.error('Logout Error:', err);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome 👋</Text>

      {user?.provider === 'google' && user?.email && (
        <Image
          source={{
            uri: `https://api.dicebear.com/9.x/initials/svg?seed=${user.name || user.email}`,
          }}
          style={styles.avatar}
        />
      )}

      <Text style={styles.name}>{user?.name || user?.email || user?.phone}</Text>
      <Text style={styles.provider}>Logged in via {user?.provider?.toUpperCase()}</Text>

      <TouchableOpacity style={styles.logoutButton} onPress={onLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 10,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    marginVertical: 10,
  },
  name: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  provider: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  logoutButton: {
    marginTop: 25,
    backgroundColor: '#e53935',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 10,
  },
  logoutText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
});

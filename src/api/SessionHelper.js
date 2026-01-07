// SessionHelper.js
// Frontend-only session tracking helper
// Call saveCurrentSession() after successful login

import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Optional: Better device info if package is installed
let DeviceInfo = null;
try {
  DeviceInfo = require('react-native-device-info');
} catch (e) {
  console.log('react-native-device-info not installed');
}

// Get device name
const getDeviceName = async () => {
  try {
    if (DeviceInfo) {
      const brand = DeviceInfo.getBrand();
      const model = DeviceInfo.getModel();
      if (brand === 'Apple') {
        return model;
      }
      return `${brand} ${model}`;
    }
    return Platform.OS === 'ios' ? 'iPhone' : 'Android Phone';
  } catch (error) {
    return Platform.OS === 'ios' ? 'iPhone' : 'Android Phone';
  }
};

// Get OS string
const getOSString = () => {
  try {
    if (DeviceInfo) {
      const version = DeviceInfo.getSystemVersion();
      return Platform.OS === 'ios' ? `iOS ${version}` : `Android ${version}`;
    }
    return Platform.OS === 'ios' ? 'iOS' : `Android ${Platform.Version}`;
  } catch (error) {
    return Platform.OS === 'ios' ? 'iOS' : 'Android';
  }
};

// Get device type
const getDeviceType = () => {
  try {
    if (DeviceInfo) {
      return DeviceInfo.isTablet() ? 'tablet' : 'mobile';
    }
    return 'mobile';
  } catch (error) {
    return 'mobile';
  }
};

/**
 * Save current session after login
 * Call this function after successful login
 * 
 * @param {string} location - Optional user location (e.g., "London, UK")
 */
export const saveCurrentSession = async (location = null) => {
  try {
    const deviceName = await getDeviceName();
    const osString = getOSString();
    const deviceType = getDeviceType();
    
    // Create session object
    const newSession = {
      id: `session_${Date.now()}`,
      deviceName: deviceName,
      deviceType: deviceType,
      os: osString,
      location: location || 'Unknown Location',
      lastActive: new Date().toISOString(),
      loginTime: new Date().toISOString(),
      status: 'active',
      isCurrent: true,
    };

    // Get existing sessions
    const existingSessions = await AsyncStorage.getItem('userSessions');
    let sessions = existingSessions ? JSON.parse(existingSessions) : [];

    // Mark all existing sessions as not current
    sessions = sessions.map(s => ({ ...s, isCurrent: false }));

    // Add new session at the beginning
    sessions.unshift(newSession);

    // Keep only last 10 sessions
    sessions = sessions.slice(0, 10);

    // Save to storage
    await AsyncStorage.setItem('userSessions', JSON.stringify(sessions));
    
    console.log('✅ Session saved:', newSession.deviceName);
    return newSession;
  } catch (error) {
    console.error('❌ Error saving session:', error);
    return null;
  }
};

/**
 * Update last active time for current session
 * Call this periodically or when app becomes active
 */
export const updateSessionActivity = async () => {
  try {
    const existingSessions = await AsyncStorage.getItem('userSessions');
    if (!existingSessions) return;

    let sessions = JSON.parse(existingSessions);
    
    sessions = sessions.map(session => {
      if (session.isCurrent) {
        return { ...session, lastActive: new Date().toISOString() };
      }
      return session;
    });

    await AsyncStorage.setItem('userSessions', JSON.stringify(sessions));
  } catch (error) {
    console.error('Error updating session activity:', error);
  }
};

/**
 * Clear all sessions (call on logout)
 */
export const clearAllSessions = async () => {
  try {
    await AsyncStorage.removeItem('userSessions');
    console.log('✅ All sessions cleared');
  } catch (error) {
    console.error('Error clearing sessions:', error);
  }
};

/**
 * Get all stored sessions
 */
export const getAllSessions = async () => {
  try {
    const sessions = await AsyncStorage.getItem('userSessions');
    return sessions ? JSON.parse(sessions) : [];
  } catch (error) {
    console.error('Error getting sessions:', error);
    return [];
  }
};

export default {
  saveCurrentSession,
  updateSessionActivity,
  clearAllSessions,
  getAllSessions,
};


// ============================================
// HOW TO USE IN YOUR LOGIN SCREEN
// ============================================
/*

// In your Login.jsx or AuthService.js:

import { saveCurrentSession } from './SessionHelper';

const handleLogin = async (email, password) => {
  try {
    // Your existing login API call
    const response = await loginAPI(email, password);
    
    if (response.success) {
      // Save token
      await AsyncStorage.setItem('userToken', response.token);
      await AsyncStorage.setItem('userData', JSON.stringify(response.user));
      
      // ✅ Add this line to save session
      await saveCurrentSession('Bradford, UK'); // Optional: pass location
      
      // Navigate to home
      navigation.navigate('Home');
    }
  } catch (error) {
    console.error('Login error:', error);
  }
};

*/


// ============================================
// HOW TO USE IN YOUR LOGOUT
// ============================================
/*

import { clearAllSessions } from './SessionHelper';

const handleLogout = async () => {
  try {
    // Clear user data
    await AsyncStorage.multiRemove(['userToken', 'userData']);
    
    // ✅ Optionally clear sessions
    // await clearAllSessions();  // Uncomment if you want to clear session history
    
    // Navigate to login
    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  } catch (error) {
    console.error('Logout error:', error);
  }
};

*/
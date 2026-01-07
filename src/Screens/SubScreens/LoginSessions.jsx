// LoginSessions.jsx
// Separate screen for viewing and managing login sessions
// Navigate here from Settings.jsx

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  RefreshControl,
  Dimensions,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { font } from '../../Assets/fonts';

// Optional: Install for better device info
// npm install react-native-device-info --legacy-peer-deps
let DeviceInfo = null;
try {
  DeviceInfo = require('react-native-device-info');
} catch (e) {
  console.log('react-native-device-info not installed, using basic info');
}

const LoginSessions = ({ navigation }) => {
  const [currentSession, setCurrentSession] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));

  const { width } = dimensions;
  const isTablet = width >= 768;

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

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

  // Load current session
  const loadCurrentSession = async () => {
    try {
      setIsLoading(true);
      const storedSession = await AsyncStorage.getItem('currentSession');

      if (storedSession) {
        const session = JSON.parse(storedSession);
        // Update last active
        session.lastActive = new Date().toISOString();
        await AsyncStorage.setItem('currentSession', JSON.stringify(session));
        setCurrentSession(session);
      } else {
        // Create new session
        const deviceName = await getDeviceName();
        const newSession = {
          id: `session_${Date.now()}`,
          deviceName: deviceName,
          os: getOSString(),
          location: 'Unknown Location',
          lastActive: new Date().toISOString(),
          loginTime: new Date().toISOString(),
          status: 'active',
        };
        await AsyncStorage.setItem('currentSession', JSON.stringify(newSession));
        setCurrentSession(newSession);
      }
    } catch (error) {
      console.error('Error loading session:', error);
      const deviceName = await getDeviceName();
      setCurrentSession({
        id: `session_${Date.now()}`,
        deviceName: deviceName,
        os: getOSString(),
        location: 'Unknown Location',
        lastActive: new Date().toISOString(),
        status: 'active',
      });
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadCurrentSession();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadCurrentSession();
  }, []);

  // Format last active time
  const formatLastActive = (dateString) => {
    if (!dateString) return 'Just now';

    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) {
      return date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });
    }
    if (diffDays === 1) {
      return `Yesterday, ${date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      })}`;
    }

    return date.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  // Handle logout
  const handleLogoutSession = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout from this device?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => performLogout(),
        },
      ]
    );
  };

  // Perform logout
  const performLogout = async () => {
    setIsLoggingOut(true);
    try {
      await AsyncStorage.multiRemove([
        'userToken',
        'userData',
        'sessionId',
        'currentSession',
        'userSessions',
      ]);

      navigation.reset({
        index: 0,
        routes: [{ name: 'SignIn' }],
      });
    } catch (error) {
      console.error('Logout error:', error);
      Alert.alert('Error', 'Failed to logout. Please try again.');
    } finally {
      setIsLoggingOut(false);
    }
  };

  const currentStyles = isTablet ? tabletStyles : styles;

  // Session Card Component
  const SessionCard = () => {
    if (!currentSession) {
      return null;
    }

    return (
      <View style={currentStyles.sessionCard}>
        {/* Device Header */}
        <View style={currentStyles.sessionHeader}>
          <View style={currentStyles.deviceIconContainer}>
            <Icon
              name="phone-portrait-outline"
              size={isTablet ? 26 : 22}
              color="#333"
            />
          </View>
          <View style={currentStyles.deviceInfoContainer}>
            <View style={currentStyles.deviceNameRow}>
              <Text style={currentStyles.deviceName}>
                {currentSession.deviceName}
              </Text>
              <View style={currentStyles.currentBadge}>
                <Text style={currentStyles.currentBadgeText}>Current Session</Text>
              </View>
            </View>
            <Text style={currentStyles.deviceOS}>{currentSession.os}</Text>
          </View>
        </View>

        {/* Session Details */}
        <View style={currentStyles.sessionDetails}>
          <View style={currentStyles.sessionDetailRow}>
            <Text style={currentStyles.sessionDetailLabel}>Location:</Text>
            <Text style={currentStyles.sessionDetailValue}>
              {currentSession.location}
            </Text>
          </View>
          <View style={currentStyles.sessionDetailRow}>
            <Text style={currentStyles.sessionDetailLabel}>Last Active:</Text>
            <Text style={currentStyles.sessionDetailValue}>
              {formatLastActive(currentSession.lastActive)}
            </Text>
          </View>
          <View style={currentStyles.sessionDetailRow}>
            <Text style={currentStyles.sessionDetailLabel}>Status:</Text>
            <Text style={currentStyles.sessionStatusActive}>Active</Text>
          </View>
        </View>

        {/* Logout Button */}
        <TouchableOpacity
          style={currentStyles.sessionLogoutButton}
          onPress={handleLogoutSession}
          disabled={isLoggingOut}
          activeOpacity={0.7}
        >
          {isLoggingOut ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={currentStyles.sessionLogoutButtonText}>Log Out</Text>
          )}
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={currentStyles.container}>
      {isLoading ? (
        <View style={currentStyles.loadingContainer}>
          <ActivityIndicator size="large" color="#000" />
          <Text style={currentStyles.loadingText}>Loading sessions...</Text>
        </View>
      ) : (
        <ScrollView
          style={currentStyles.scrollView}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {/* Info Section */}
          <View style={currentStyles.infoSection}>
            <Text style={currentStyles.infoTitle}>Active Sessions</Text>
            <Text style={currentStyles.infoText}>
              Manage your account activity. Review devices currently signed in and
              log out of any you don't recognize.
            </Text>
          </View>

          {/* Sessions List */}
          <View style={currentStyles.sessionsContainer}>
            <SessionCard />
          </View>

          {/* Info Note */}
          <View style={currentStyles.infoNote}>
            <Icon name="information-circle-outline" size={20} color="#666" />
            <Text style={currentStyles.infoNoteText}>
              This shows your current device. To see and manage sessions across all
              devices, backend integration is required.
            </Text>
          </View>

          {/* Security Tip */}
          <View style={currentStyles.securityTip}>
            <Icon name="shield-checkmark-outline" size={20} color="#666" />
            <Text style={currentStyles.securityTipText}>
              For better security, change your password regularly and enable
              2-Factor Authentication.
            </Text>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

// ==========================================
// MOBILE STYLES
// ==========================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    fontFamily: font.regular,
    color: '#666',
  },
  scrollView: {
    flex: 1,
  },
  infoSection: {
    padding: 16,
  },
  infoTitle: {
    fontSize: 18,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    fontFamily: font.regular,
    color: '#666',
    lineHeight: 20,
  },
  sessionsContainer: {
    paddingHorizontal: 16,
  },
  sessionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  sessionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  deviceIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  deviceInfoContainer: {
    flex: 1,
  },
  deviceNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 4,
  },
  deviceName: {
    fontSize: 16,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#000',
  },
  deviceOS: {
    fontSize: 13,
    fontFamily: font.regular,
    color: '#666',
  },
  currentBadge: {
    backgroundColor: '#FFEBE6',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  currentBadgeText: {
    fontSize: 11,
    fontFamily: font.medium,
    fontWeight: '500',
    color: '#FF6B4A',
  },
  sessionDetails: {
    marginBottom: 12,
    marginLeft: 56,
  },
  sessionDetailRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  sessionDetailLabel: {
    fontSize: 14,
    fontFamily: font.medium,
    fontWeight: '500',
    color: '#666',
    width: 90,
  },
  sessionDetailValue: {
    fontSize: 14,
    fontFamily: font.regular,
    color: '#333',
    flex: 1,
  },
  sessionStatusActive: {
    fontSize: 14,
    fontFamily: font.medium,
    fontWeight: '500',
    color: '#4CAF50',
  },
  sessionLogoutButton: {
    backgroundColor: '#000',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginLeft: 56,
  },
  sessionLogoutButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: font.semibold,
    fontWeight: '600',
  },
  infoNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginTop: 8,
    backgroundColor: '#FFF9E6',
    marginHorizontal: 16,
    borderRadius: 12,
    gap: 12,
  },
  infoNoteText: {
    flex: 1,
    fontSize: 13,
    fontFamily: font.regular,
    color: '#666',
    lineHeight: 18,
  },
  securityTip: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginTop: 16,
    gap: 12,
  },
  securityTipText: {
    flex: 1,
    fontSize: 12,
    fontFamily: font.regular,
    color: '#666',
    lineHeight: 18,
  },
});

// ==========================================
// TABLET STYLES
// ==========================================
const tabletStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 18,
    fontFamily: font.regular,
    color: '#666',
  },
  scrollView: {
    flex: 1,
    maxWidth: 800,
    alignSelf: 'center',
    width: '100%',
  },
  infoSection: {
    padding: 24,
  },
  infoTitle: {
    fontSize: 22,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#000',
    marginBottom: 10,
  },
  infoText: {
    fontSize: 16,
    fontFamily: font.regular,
    color: '#666',
    lineHeight: 24,
  },
  sessionsContainer: {
    paddingHorizontal: 24,
  },
  sessionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sessionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  deviceIconContainer: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  deviceInfoContainer: {
    flex: 1,
  },
  deviceNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 4,
  },
  deviceName: {
    fontSize: 20,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#000',
  },
  deviceOS: {
    fontSize: 15,
    fontFamily: font.regular,
    color: '#666',
  },
  currentBadge: {
    backgroundColor: '#FFEBE6',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
  },
  currentBadgeText: {
    fontSize: 13,
    fontFamily: font.medium,
    fontWeight: '500',
    color: '#FF6B4A',
  },
  sessionDetails: {
    marginBottom: 16,
    marginLeft: 68,
  },
  sessionDetailRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  sessionDetailLabel: {
    fontSize: 16,
    fontFamily: font.medium,
    fontWeight: '500',
    color: '#666',
    width: 110,
  },
  sessionDetailValue: {
    fontSize: 16,
    fontFamily: font.regular,
    color: '#333',
    flex: 1,
  },
  sessionStatusActive: {
    fontSize: 16,
    fontFamily: font.medium,
    fontWeight: '500',
    color: '#4CAF50',
  },
  sessionLogoutButton: {
    backgroundColor: '#000',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 10,
    alignSelf: 'flex-start',
    marginLeft: 68,
  },
  sessionLogoutButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: font.semibold,
    fontWeight: '600',
  },
  infoNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingVertical: 20,
    marginTop: 12,
    backgroundColor: '#FFF9E6',
    marginHorizontal: 24,
    borderRadius: 14,
    gap: 14,
  },
  infoNoteText: {
    flex: 1,
    fontSize: 15,
    fontFamily: font.regular,
    color: '#666',
    lineHeight: 22,
  },
  securityTip: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 24,
    paddingVertical: 20,
    marginTop: 20,
    gap: 14,
  },
  securityTipText: {
    flex: 1,
    fontSize: 14,
    fontFamily: font.regular,
    color: '#666',
    lineHeight: 22,
  },
});

export default LoginSessions;
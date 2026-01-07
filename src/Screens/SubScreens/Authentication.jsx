




import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  TextInput,
  Alert,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { font } from '../../Assets/fonts';
const {width: deviceWidth, height: deviceHeight} = Dimensions.get('window');
const baseWidth = 375; // Base width for standard scaling (iPhone 6/7/8)
const baseHeight = 667; // Base height for standard scaling (iPhone 6/7/8)
const scaleWidth = deviceWidth / baseWidth;
const scaleHeight = deviceHeight / baseHeight;
const scale = Math.min(scaleWidth, scaleHeight); // Use the smaller scale for better proportionality

const TwoFactorAuthentication = ({ navigation, route }) => {
  const [isEnabled, setIsEnabled] = useState(true);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [verified, setVerified] = useState(false);
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));

  const { width: screenWidth } = dimensions;
  const isTablet = screenWidth >= 768;

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  // ✅ Listen for params from other screens
  useEffect(() => {
    if (route?.params?.resetState) {
      setVerified(false);
      setPhoneNumber('');
      setIsEnabled(false);
    } else if (route?.params?.verified && route?.params?.phoneNumber) {
      setVerified(true);
      setPhoneNumber(route.params.phoneNumber);
      setIsEnabled(true);
    }
  }, [route?.params]);

  const handleGoBack = () => {
    navigation.goBack();
  };

  // ✅ UPDATED: Simple toggle without alert
  const handleToggle = () => {
    setIsEnabled(!isEnabled);
    if (isEnabled) {
      // When turning OFF, reset verified state and phone number
      setVerified(false);
      setPhoneNumber('');
    }
  };

  // ✅ Format phone number as user types
  const formatPhoneNumber = (text) => {
    // Remove all non-digit characters except +
    const cleaned = text.replace(/[^\d+]/g, '');
    
    // Ensure it starts with +44
    if (!cleaned.startsWith('+44')) {
      if (cleaned.startsWith('44')) {
        return '+' + cleaned;
      } else if (cleaned.startsWith('+')) {
        return cleaned;
      } else {
        return '+44' + cleaned;
      }
    }
    
    // Format: +44 20 7123 4567
    let formatted = '+44';
    const remaining = cleaned.substring(3);
    
    if (remaining.length > 0) {
      formatted += ' ' + remaining.substring(0, 2);
    }
    if (remaining.length > 2) {
      formatted += ' ' + remaining.substring(2, 6);
    }
    if (remaining.length > 6) {
      formatted += ' ' + remaining.substring(6, 10);
    }
    
    return formatted;
  };

  const handlePhoneChange = (text) => {
    const formatted = formatPhoneNumber(text);
    // Only allow up to the full format length: +44 20 7123 4567 = 17 characters
    if (formatted.length <= 17) {
      setPhoneNumber(formatted);
    }
  };

  // ✅ Validate phone number format
  const isValidPhoneNumber = (phone) => {
    // Expected format: +44 20 7123 4567 (17 characters with spaces)
    const phoneRegex = /^\+44 \d{2} \d{4} \d{4}$/;
    return phoneRegex.test(phone);
  };

  const handleSendCode = () => {
    if (!isEnabled) {
      Alert.alert('Error', 'Please enable Two-Factor Authentication first');
      return;
    }
    
    if (!phoneNumber.trim()) {
      Alert.alert('Error', 'Please enter a phone number');
      return;
    }

    if (!isValidPhoneNumber(phoneNumber)) {
      Alert.alert('Invalid Format', 'Please enter phone number in format: +44 20 7123 4567');
      return;
    }

    console.log('Sending code to:', phoneNumber);
    navigation.navigate('OTPVerification', {
      phoneNumber: phoneNumber,
      from: 'TwoFactorAuthentication',
    });
  };

  const handleRemovePhone = () => {
    Alert.alert(
      'Remove Phone Number',
      'Are you sure you want to remove this phone number?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            setVerified(false);
            setPhoneNumber('');
          },
        },
      ]
    );
  };

  const currentStyles = isTablet ? tabletStyles : styles;

  // ✅ Check if button should be enabled
  const isButtonEnabled = isEnabled && isValidPhoneNumber(phoneNumber);

  const CustomSwitch = ({ value, onValueChange }) => (
    <TouchableOpacity
      style={[currentStyles.customSwitch, value ? currentStyles.switchOn : currentStyles.switchOff]}
      onPress={onValueChange}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={['#CACACA', '#FBFBFB']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={[currentStyles.switchThumb, value ? currentStyles.thumbOn : currentStyles.thumbOff]}
      />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={currentStyles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F5F5" />
      
      <View style={currentStyles.header}>
        <TouchableOpacity style={currentStyles.backButton} onPress={handleGoBack}>
          <Icon name="arrow-back" size={isTablet ? 28 : 24} color="#000" />
        </TouchableOpacity>
        <Text style={currentStyles.headerTitle}>Two-Factor Authentication</Text>
        <View style={currentStyles.headerRight} />
      </View>

      <View style={currentStyles.content}>
        <View style={currentStyles.toggleSection}>
          <Text style={currentStyles.toggleTitle}>Two-Factor Authentication</Text>
          <CustomSwitch value={isEnabled} onValueChange={handleToggle} />
        </View>

        {isEnabled && verified ? (
          // ✅ VERIFIED STATE
          <>
            <View style={currentStyles.verifiedBox}>
              <Text style={currentStyles.verifiedDescription}>
                2FA via SMS is active. A 4-digit code will be sent to your phone for every login. This adds an extra layer of protection to your account.
              </Text>
            </View>

            <View style={currentStyles.phoneContainer}>
              <View style={currentStyles.phoneInfoBox}>
                <View style={currentStyles.phoneTextContainer}>
                  <Text style={currentStyles.phoneNumber}>{phoneNumber}</Text>
                  <Text style={currentStyles.phoneSubtext}>Codes are by text message</Text>
                  <Text style={currentStyles.verifiedText}>Verified</Text>
                </View>
                <TouchableOpacity onPress={handleRemovePhone} style={currentStyles.deleteButton}>
                  <Icon name="trash-outline" size={isTablet ? 26 : 24} color="#E74C3C" />
                </TouchableOpacity>
              </View>
            </View>
          </>
        ) : (
          // ✅ INPUT STATE
          <>
            <Text style={currentStyles.description}>
              Add your phone number so we can send you a verification code each time you log in.
            </Text>

            <View style={currentStyles.inputSection}>
              <Text style={currentStyles.inputLabel}>Enter a Phone Number</Text>
              <TextInput
                style={[
                  currentStyles.textInput,
                  !isEnabled && currentStyles.textInputDisabled
                ]}
                value={phoneNumber}
                onChangeText={handlePhoneChange}
                placeholder="+44 20 7123 4567"
                placeholderTextColor="#999"
                keyboardType="phone-pad"
                editable={isEnabled}
                maxLength={17}
              />
              {phoneNumber.length > 0 && !isValidPhoneNumber(phoneNumber) && (
                <Text style={currentStyles.errorText}>
                  Format: +44 20 7123 4567
                </Text>
              )}
            </View>
          </>
        )}
      </View>

      {isEnabled && !verified && (
        <View style={currentStyles.bottomSection}>
          <TouchableOpacity  
            onPress={handleSendCode} 
            activeOpacity={0.8} 
            style={{ borderRadius: isTablet ? 12 : 8 }}
            disabled={!isButtonEnabled}
          >
            <LinearGradient
              colors={isButtonEnabled ?  ['#000000', '#252525'] : ['#E8E8E8', '#E8E8E8']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={currentStyles.sendButton}
            >
              <Text style={[
                currentStyles.sendButtonText,
                !isButtonEnabled && currentStyles.sendButtonTextDisabled
              ]}>
                Send Code
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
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
  header: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#E8E8E8',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: font.medium,
    fontWeight: '600',
    color: '#000000',
    flex: 1,
    textAlign: 'center',
    marginRight: 40,
  },
  headerRight: {
    width: 40,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  toggleSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
    paddingVertical: 4,
  },
  toggleTitle: {
    fontSize: 16,
    fontFamily: font.medium,
    fontWeight: '500',
    color: '#000000',
    flex: 1,
  },
  description: {
    fontSize: 14,
    fontFamily: font.regular,
    fontWeight: '400',
    color: '#000000',
    lineHeight: 20,
    marginBottom: 32,
  },
  inputSection: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 16,
    fontFamily: font.medium,
    fontWeight: '500',
    color: '#000000',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#E8E8E8',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    fontFamily: font.regular,
    color: '#333333',
    borderWidth: 0,
    height: 50,
  },
  textInputDisabled: {
    backgroundColor: '#F0F0F0',
    color: '#999999',
  },
  errorText: {
    fontSize: 12,
    fontFamily: font.regular,
    color: '#E74C3C',
    marginTop: 4,
  },
  verifiedBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  verifiedDescription: {
    fontSize: 14,
    fontFamily: font.regular,
    fontWeight: '400',
    color: '#000000',
    lineHeight: 21,
  },
  phoneContainer: {
    marginBottom: 24,
  },
  phoneInfoBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  phoneTextContainer: {
    flex: 1,
  },
  phoneNumber: {
    fontSize: 16,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 6,
  },
  phoneSubtext: {
    fontSize: 13,
    fontFamily: font.regular,
    fontWeight: '400',
    color: '#666666',
    marginBottom: 6,
  },
  verifiedText: {
    fontSize: 13,
    fontFamily: font.medium,
    fontWeight: '500',
    color: '#4CAF50',
  },
  deleteButton: {
    padding: 8,
    marginLeft: 12,
  },
  bottomSection: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    paddingBottom: 5,
  },
  sendButton: {
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: font.semibold,
    fontWeight: '600',
    textAlign: 'center',
  },
  sendButtonTextDisabled: {
    color: '#999999',
  },
  customSwitch: {
    width: 50,
    height: 26,
    borderRadius: 6,
    padding: 2,
    justifyContent: 'center',
  },
  switchOn: { 
    backgroundColor: 'black' 
  },
  switchOff: { 
    backgroundColor: '#E3E3E3' 
  },
  switchThumb: { 
    width: 18, 
    height: 18, 
    borderRadius: 3 
  },
  thumbOn: { 
    alignSelf: 'flex-end' 
  },
  thumbOff: { 
    alignSelf: 'flex-start' 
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
  header: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 24,
    paddingHorizontal: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#E8E8E8',
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontSize: 26,
    fontFamily: font.bold,
    fontWeight: '700',
    color: '#000000',
    flex: 1,
    textAlign: 'center',
    marginRight: 44,
  },
  headerRight: {
    width: 44,
  },
  content: {
    flex: 1,
    paddingHorizontal: 60,
    paddingTop: 40,
    maxWidth: 800,
    alignSelf: 'center',
    width: '100%',
  },
  toggleSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 30,
    paddingVertical: 4,
  },
  toggleTitle: {
    fontSize: 22,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#000000',
    flex: 1,
  },
  description: {
    fontSize: 18,
    fontFamily: font.regular,
    fontWeight: '400',
    color: '#666666',
    lineHeight: 28,
    marginBottom: 48,
  },
  inputSection: {
    marginBottom: 36,
  },
  inputLabel: {
    fontSize: 18,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 12,
  },
  textInput: {
    backgroundColor: '#E8E8E8',
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 18,
    fontSize: 20,
    fontFamily: font.regular,
    color: '#333333',
    borderWidth: 0,
    height: 64,
  },
  textInputDisabled: {
    backgroundColor: '#F0F0F0',
    color: '#999999',
  },
  errorText: {
    fontSize: 14,
    fontFamily: font.regular,
    color: '#E74C3C',
    marginTop: 6,
  },
  verifiedBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 24,
    marginBottom: 24,
  },
  verifiedDescription: {
    fontSize: 18,
    fontFamily: font.regular,
    fontWeight: '400',
    color: '#000000',
    lineHeight: 28,
  },
  phoneContainer: {
    marginBottom: 36,
  },
  phoneInfoBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  phoneTextContainer: {
    flex: 1,
  },
  phoneNumber: {
    fontSize: 20,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 8,
  },
  phoneSubtext: {
    fontSize: 16,
    fontFamily: font.regular,
    fontWeight: '400',
    color: '#666666',
    marginBottom: 8,
  },
  verifiedText: {
    fontSize: 16,
    fontFamily: font.medium,
    fontWeight: '500',
    color: '#4CAF50',
  },
  deleteButton: {
    padding: 12,
    marginLeft: 16,
  },
  bottomSection: {
    paddingHorizontal: 60,
    paddingVertical: 30,
    paddingBottom: 50,
    maxWidth: 800,
    alignSelf: 'center',
    width: '100%',
  },
  sendButton: {
    paddingVertical: 20,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontFamily: font.bold,
    fontWeight: '700',
    textAlign: 'center',
  },
  sendButtonTextDisabled: {
    color: '#999999',
  },
  customSwitch: {
    width: 70,
    height: 34,
    borderRadius: 8,
    padding: 3,
    justifyContent: 'center',
  },
  switchOn: { 
    backgroundColor: 'black' 
  },
  switchOff: { 
    backgroundColor: '#E3E3E3' 
  },
  switchThumb: { 
    width: 24, 
    height: 24, 
    borderRadius: 3 
  },
  thumbOn: { 
    alignSelf: 'flex-end' 
  },
  thumbOff: { 
    alignSelf: 'flex-start' 
  },
});

export default TwoFactorAuthentication;
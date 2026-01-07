import React, { useState, useEffect, useRef } from 'react';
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
const OTPVerification = ({ navigation, route }) => {
  const [otp, setOtp] = useState(['', '', '', '']);
  const [timer, setTimer] = useState(59);
  const [canResend, setCanResend] = useState(false);
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  
  const inputRefs = useRef([]);
  
  const { phoneNumber = '+44*******123', from } = route.params || {};

  const { width: screenWidth } = dimensions;
  const isTablet = screenWidth >= 768;

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    } else {
      setCanResend(true);
    }
  }, [timer]);

  const handleGoBack = () => {
    navigation.goBack();
  };

  const handleOtpChange = (value, index) => {
    if (value.length > 1) {
      value = value[0];
    }

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleResendCode = () => {
    if (canResend) {
      setTimer(59);
      setCanResend(false);
      setOtp(['', '', '', '']);
      Alert.alert('Success', 'Verification code has been resent!');
    }
  };

  // ✅ UPDATED: Navigate to Verifyanddelete screen
  const handleVerify = () => {
    const otpCode = otp.join('');
    if (otpCode.length !== 4) {
      Alert.alert('Error', 'Please enter complete OTP code');
      return;
    }

    console.log('Verifying OTP:', otpCode);
    
    // ✅ Navigate to Verifyanddelete screen with phone number
    Alert.alert('Success', 'OTP verified successfully!', [
      {
        text: 'OK',
        onPress: () => {
          navigation.navigate('Verifyanddelete', {
            phoneNumber: phoneNumber,
          });
        },
      },
    ]);
  };

  const currentStyles = isTablet ? tabletStyles : styles;

  return (
    <SafeAreaView style={currentStyles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F5F5" />

      <View style={currentStyles.content}>
        <Text style={currentStyles.title}>OTP code verification</Text>
        
        <Text style={currentStyles.description}>
          We have sent an OTP code to your phone{'\n'}
          {phoneNumber}. Enter OTP code below to verify
        </Text>

        <View style={currentStyles.otpContainer}>
          {otp.map((digit, index) => (
            <TextInput
              key={index}
              ref={(ref) => (inputRefs.current[index] = ref)}
              style={currentStyles.otpInput}
              value={digit}
              onChangeText={(value) => handleOtpChange(value, index)}
              onKeyPress={(e) => handleKeyPress(e, index)}
              keyboardType="number-pad"
              maxLength={1}
              selectTextOnFocus
            />
          ))}
        </View>

        <View style={currentStyles.resendSection}>
          <Text style={currentStyles.resendQuestion}>Didn't receive code?</Text>
          <TouchableOpacity onPress={handleResendCode} disabled={!canResend}>
            <Text style={[currentStyles.resendText, !canResend && currentStyles.resendTextDisabled]}>
              You can resend code in {timer}s
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={currentStyles.bottomSection}>
        <TouchableOpacity 
          onPress={handleVerify}
          activeOpacity={0.8}
          style={{ borderRadius: isTablet ? 12 : 8 }}
        >
          <LinearGradient
         colors={['#000000', '#252525']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={currentStyles.verifyButton}
          >
            <Text style={currentStyles.verifyButtonText}>Verify</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

// ... (keep all your existing styles)

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 150,
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontFamily: font.bold,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 10,
    textAlign: 'center',
  },
  description: {
    fontSize: 14,
    fontFamily: font.regular,
    fontWeight: '400',
    color: '#666666',
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 15,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 10,
  },
  otpInput: {
    width: 60,
    height: 60,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    fontSize: 24,
    fontFamily: font.bold,
    fontWeight: '700',
    color: '#000000',
    textAlign: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  resendSection: {
    alignItems: 'center',
    gap: 8,
  },
  resendQuestion: {
    fontSize: 14,
    fontFamily: font.regular,
    fontWeight: '400',
    color: '#666666',
  },
  resendText: {
    fontSize: 14,
    fontFamily: font.medium,
    fontWeight: '500',
    color: '#000000',
  },
  resendTextDisabled: {
    color: '#999999',
  },
  bottomSection: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    paddingBottom: 10,
  },
  verifyButton: {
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
  verifyButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontFamily: font.semibold,
    fontWeight: '600',
    textAlign: 'center',
  },
});

const tabletStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  content: {
    flex: 1,
    paddingHorizontal: 60,
    paddingTop: 60,
    alignItems: 'center',
    maxWidth: 800,
    alignSelf: 'center',
    width: '100%',
  },
  title: {
    fontSize: 28,
    fontFamily: font.bold,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 24,
    textAlign: 'center',
  },
  description: {
    fontSize: 18,
    fontFamily: font.regular,
    fontWeight: '400',
    color: '#666666',
    lineHeight: 28,
    textAlign: 'center',
    marginBottom: 60,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginBottom: 48,
  },
  otpInput: {
    width: 80,
    height: 80,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    fontSize: 32,
    fontFamily: font.bold,
    fontWeight: '700',
    color: '#000000',
    textAlign: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  resendSection: {
    alignItems: 'center',
    gap: 12,
  },
  resendQuestion: {
    fontSize: 18,
    fontFamily: font.regular,
    fontWeight: '400',
    color: '#666666',
  },
  resendText: {
    fontSize: 18,
    fontFamily: font.medium,
    fontWeight: '500',
    color: '#000000',
  },
  resendTextDisabled: {
    color: '#999999',
  },
  bottomSection: {
    paddingHorizontal: 60,
    paddingVertical: 30,
    paddingBottom: 50,
    maxWidth: 800,
    alignSelf: 'center',
    width: '100%',
  },
  verifyButton: {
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
  verifyButtonText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontFamily: font.bold,
    fontWeight: '700',
    textAlign: 'center',
  },
});

export default OTPVerification;


import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  StatusBar,
  Alert,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Envelope from '../../Assets/Images/Envelope.svg';
import LinearGradient from 'react-native-linear-gradient';
import { font } from '../../Assets/fonts';  // ✅ Added font import
const {width: deviceWidth, height: deviceHeight} = Dimensions.get('window');
const baseWidth = 375; // Base width for standard scaling (iPhone 6/7/8)
const baseHeight = 667; // Base height for standard scaling (iPhone 6/7/8)
const scaleWidth = deviceWidth / baseWidth;
const scaleHeight = deviceHeight / baseHeight;
const scale = Math.min(scaleWidth, scaleHeight); // Use the smaller scale for better proportionality
const ResetPassword = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));

  const { width: screenWidth } = dimensions;
  const isTablet = screenWidth >= 768;

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  const handleGoBack = () => {
    if (navigation && navigation.goBack) {
      navigation.goBack();
    }
  };

  const handleSendResetLink = async () => {
    if (!email.trim()) {
      Alert.alert('Error', 'Please enter your email address');
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    setIsLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      Alert.alert(
        'Reset Link Sent',
        `A password reset link has been sent to ${email}. Please check your email and follow the instructions to reset your password.`,
        [
          {
            text: 'OK',
            onPress: () => {
              // Navigate back to sign in or clear the email field
              setEmail('');
            }
          }
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to send reset link. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToSignIn = () => {
    if (navigation) {
      navigation.navigate('SignIn');
    }
  };

  const currentStyles = isTablet ? tabletStyles : styles;

  return (
    <SafeAreaView style={currentStyles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F5F5" />
      


      {/* Content */}
      <View style={currentStyles.content}>
        {/* Description */}
        <Text style={currentStyles.description}>
          Enter the email linked to your account and we'll send you a secure link to reset your password.
        </Text>

        {/* Email Input */}
        <View style={currentStyles.inputContainer}>
          <View style={currentStyles.inputWrapper}>
          
            <Envelope width={isTablet ? 28 : 22} height={isTablet ? 28 : 22} />
            <TextInput
              style={currentStyles.emailInput}
              value={email}
              onChangeText={setEmail}
              placeholder="Email Address"
              placeholderTextColor="#616161"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!isLoading}
            />
          </View>
        </View>

        {/* Send Reset Link Button */}
        <TouchableOpacity 
          onPress={handleSendResetLink}
          activeOpacity={0.8}
          style={currentStyles.buttonWrapper}
          disabled={isLoading}
        >
          <LinearGradient
            colors={['#455625', '#97BC51']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[currentStyles.sendButton, isLoading && currentStyles.disabledButton]}
          >
            <Text style={currentStyles.sendButtonText}>
              {isLoading ? 'Sending...' : 'Send Reset Link'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Back to Sign In Button */}
        <TouchableOpacity 
          onPress={handleBackToSignIn}
          style={currentStyles.backToSignInButton}
          disabled={isLoading}
        >
          <Text style={currentStyles.backToSignInText}>Back to Sign In</Text>
        </TouchableOpacity>
      </View>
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
    borderBottomColor: '#F0F0F0',
  },
  backButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: font.semibold,  // ✅ Added
    fontWeight: '600',
    color: '#000000',
    flex: 1,
    textAlign: 'center',
    marginRight: 32,
  },
  headerRight: {
    width: 32,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 32,
  },
  description: {
    fontSize: 14,
    fontFamily: font.regular,  // ✅ Added
    fontWeight: '400',
    color: 'black',
    lineHeight: 20,
    marginBottom: 32,
    textAlign: 'left',
  },
  inputContainer: {
    marginBottom: 24,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8E8E8',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DDDDDD',
    paddingHorizontal: 16,
    height: 50,
  },
  inputIcon: {
    marginRight: 12,
    width: 20,
  },
  emailInput: {
    flex: 1,
    fontSize: 14,
    fontWeight:400,
    fontFamily: font.regular,  // ✅ Added
    color: '#616161',
    paddingVertical: 0,
  },
  buttonWrapper: {
    marginBottom: 16,
    borderRadius: 12,
  },
  sendButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  disabledButton: {
    opacity: 0.7,
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontFamily: font.semibold,  // ✅ Added
    fontWeight: '600',
    textAlign: 'center',
  },
  backToSignInButton: {
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#455625',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backToSignInText: {
    color: '#455625',
    fontSize: 18,
    fontFamily: font.semibold,  // ✅ Added
    fontWeight: '600',
    textAlign: 'center',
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
    borderBottomColor: '#F0F0F0',
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontSize: 26,
    fontFamily: font.bold,  // ✅ Added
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
    paddingTop: 48,
    maxWidth: 800,
    alignSelf: 'center',
    width: '100%',
  },
  description: {
    fontSize: 20,
    fontFamily: font.regular,  // ✅ Added
    fontWeight: '400',
    color: '#666666',
    lineHeight: 28,
    marginBottom: 48,
    textAlign: 'left',
  },
  inputContainer: {
    marginBottom: 36,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8E8E8',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DDDDDD',
    paddingHorizontal: 24,
    height: 64,
  },
  inputIcon: {
    marginRight: 16,
    width: 22,
  },
  emailInput: {
    flex: 1,
    fontSize: 25,
    fontFamily: font.regular,  // ✅ Added
    color: '#333333',
    paddingVertical: 0,
  },
  buttonWrapper: {
    marginBottom: 24,
    borderRadius: 16,
  },
  sendButton: {
    paddingVertical: 20,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  disabledButton: {
    opacity: 0.7,
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontFamily: font.bold,  // ✅ Added
    fontWeight: '700',
    textAlign: 'center',
  },
  backToSignInButton: {
    paddingVertical: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DDDDDD',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backToSignInText: {
    color: '#333333',
    fontSize: 22,
    fontFamily: font.semibold,  // ✅ Added
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default ResetPassword;
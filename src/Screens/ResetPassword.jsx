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
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Envelope from '../Assets/Images/Envelope.svg';
import LinearGradient from 'react-native-linear-gradient';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { font } from '../Assets/fonts';
import { RecoverPassword } from '../api/ForgotPassword';

const { width: deviceWidth, height: deviceHeight } = Dimensions.get('window');
const baseWidth = 375;
const baseHeight = 667;
const scaleWidth = deviceWidth / baseWidth;
const scaleHeight = deviceHeight / baseHeight;
const scale = Math.min(scaleWidth, scaleHeight);

const ResetPassword = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const [emailError, setEmailError] = useState('');

  const { width: screenWidth } = dimensions;
  const isTablet = screenWidth >= 768;

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  // ✅ Email validation
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // ✅ Handle email change
  const handleEmailChange = (text) => {
    setEmail(text);
    if (emailError) setEmailError('');
  };

  // ✅ Handle send reset link
  const handleSendResetLink = async () => {
    // Validate email
    if (!email.trim()) {
      setEmailError('Email address is required');
      return;
    }

    if (!validateEmail(email.trim())) {
      setEmailError('Please enter a valid email address');
      return;
    }

    setIsLoading(true);
    setEmailError('');

    try {
      console.log('🚀 Sending password recovery request for:', email);
      
      const response = await RecoverPassword(email.trim().toLowerCase());
      
      console.log('✅ Recovery response:', response);

      // If we get here, the email was sent successfully
      setEmailSent(true);
      
      Alert.alert(
        'Password Sent! ✉️',
        `Your password has been sent to:\n\n${email}\n\nPlease check your inbox and spam folder.`,
        [
          {
            text: 'OK',
            onPress: () => {
              // Optionally navigate back to sign in
            }
          }
        ]
      );
      
    } catch (error) {
      console.error('❌ Recovery error:', error);
      
      let errorMessage = 'Failed to send password. Please try again.';
      
      if (error.response) {
        if (error.response.status === 404 || error.response.status === 400) {
          errorMessage = 'No account found with this email address.';
        } else if (error.response.status === 500) {
          errorMessage = 'Server error. Please try again later.';
        }
      } else if (error.message === 'Network Error') {
        errorMessage = 'Network error. Please check your internet connection.';
      }

      Alert.alert('Error', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // ✅ Handle back to sign in
  const handleBackToSignIn = () => {
    if (navigation) {
      navigation.navigate('SignIn');
    }
  };

  const currentStyles = isTablet ? tabletStyles : styles;

  // ✅ Success screen after email is sent
  if (emailSent) {
    return (
      <SafeAreaView style={currentStyles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#F5F5F5" />
        
        <View style={currentStyles.successContent}>
          <View style={currentStyles.successIconContainer}>
            <Ionicons 
              name="checkmark-circle" 
              size={isTablet ? 80 : 60} 
              color="#455625" 
            />
          </View>
          
          <Text style={currentStyles.successTitle}>Check Your Email</Text>
          
          <Text style={currentStyles.successDescription}>
            Your password has been sent to:
          </Text>
          
          <Text style={currentStyles.emailText}>{email}</Text>
          
          <Text style={currentStyles.successNote}>
            Please check your inbox and spam folder. Use the password in the email to sign in.
          </Text>

          <TouchableOpacity 
            onPress={() => {
              setEmailSent(false);
              setEmail('');
            }}
            style={currentStyles.resendButton}
          >
            <Text style={currentStyles.resendButtonText}>
              Didn't receive email? Try again
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={handleBackToSignIn}
            activeOpacity={0.8}
            style={currentStyles.buttonWrapper}
          >
            <LinearGradient
              colors={['#455625', '#97BC51']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={currentStyles.sendButton}
            >
              <Text style={currentStyles.sendButtonText}>Back to Sign In</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={currentStyles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F5F5" />
      
      <KeyboardAvoidingView 
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={currentStyles.content}>
          {/* Description */}
          <Text style={currentStyles.description}>
            Enter the email linked to your account and we'll send you a secure link to reset your password.
          </Text>

          {/* Email Input */}
          <View style={currentStyles.inputContainer}>
            <View style={[
              currentStyles.inputWrapper,
              emailError ? currentStyles.inputError : null
            ]}>
              <Envelope width={isTablet ? 28 : 22} height={isTablet ? 28 : 22} />
              <TextInput
                style={currentStyles.emailInput}
                value={email}
                onChangeText={handleEmailChange}
                placeholder="Email Address"
                placeholderTextColor="#616161"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                editable={!isLoading}
                returnKeyType="done"
                onSubmitEditing={handleSendResetLink}
              />
              {email.length > 0 && !isLoading && (
                <TouchableOpacity 
                  onPress={() => setEmail('')}
                  style={currentStyles.clearButton}
                >
                  <Ionicons 
                    name="close-circle" 
                    size={isTablet ? 24 : 20} 
                    color="#999" 
                  />
                </TouchableOpacity>
              )}
            </View>
            
            {/* Error Message */}
            {emailError ? (
              <View style={currentStyles.errorContainer}>
                <Ionicons 
                  name="alert-circle" 
                  size={isTablet ? 16 : 14} 
                  color="#DC3545" 
                />
                <Text style={currentStyles.errorText}>{emailError}</Text>
              </View>
            ) : null}
          </View>

          {/* Send Reset Link Button */}
          <TouchableOpacity 
            onPress={handleSendResetLink}
            activeOpacity={0.8}
            style={currentStyles.buttonWrapper}
            disabled={isLoading}
          >
            <LinearGradient
              colors={isLoading ? ['#999', '#AAA'] : ['#455625', '#97BC51']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={currentStyles.sendButton}
            >
              {isLoading ? (
                <View style={currentStyles.loadingContainer}>
                  <ActivityIndicator size="small" color="#FFFFFF" />
                  <Text style={[currentStyles.sendButtonText, { marginLeft: 10 }]}>
                    Sending...
                  </Text>
                </View>
              ) : (
                <Text style={currentStyles.sendButtonText}>Send Reset Link</Text>
              )}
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
      </KeyboardAvoidingView>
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
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 32,
  },
  description: {
    fontSize: 14,
    fontFamily: font.regular,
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
  inputError: {
    borderColor: '#DC3545',
    borderWidth: 1.5,
  },
  emailInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '400',
    fontFamily: font.regular,
    color: '#333',
    paddingVertical: 0,
    marginLeft: 12,
  },
  clearButton: {
    padding: 4,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    paddingHorizontal: 4,
  },
  errorText: {
    fontSize: 12,
    fontFamily: font.regular,
    color: '#DC3545',
    marginLeft: 6,
  },
  buttonWrapper: {
    marginBottom: 16,
    borderRadius: 12,
    overflow: 'hidden',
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
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontFamily: font.semibold,
    fontWeight: '600',
    textAlign: 'center',
    paddingHorizontal:12,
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
    fontFamily: font.semibold,
    fontWeight: '600',
    textAlign: 'center',
  },
  // Success Screen Styles
  successContent: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
    alignItems: 'center',
  },
  successIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  successTitle: {
    fontSize: 24,
    fontFamily: font.bold,
    fontWeight: '700',
    color: '#333',
    textAlign: 'center',
    marginBottom: 16,
  },
  successDescription: {
    fontSize: 14,
    fontFamily: font.regular,
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
  },
  emailText: {
    fontSize: 16,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#455625',
    textAlign: 'center',
    marginBottom: 16,
  },
  successNote: {
    fontSize: 13,
    fontFamily: font.regular,
    color: '#999',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 32,
    paddingHorizontal: 20,
  },
  resendButton: {
    paddingVertical: 12,
    marginBottom: 24,
  },
  resendButtonText: {
    fontSize: 14,
    fontFamily: font.medium,
    color: '#455625',
    textDecorationLine: 'underline',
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
  content: {
    flex: 1,
    paddingHorizontal: 60,
    paddingTop: 48,
    maxWidth: 600,
    alignSelf: 'center',
    width: '100%',
  },
  description: {
    fontSize: 20,
    fontFamily: font.regular,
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
  inputError: {
    borderColor: '#DC3545',
    borderWidth: 2,
  },
  emailInput: {
    flex: 1,
    fontSize: 20,
    fontFamily: font.regular,
    color: '#333333',
    paddingVertical: 0,
    marginLeft: 16,
  },
  clearButton: {
    padding: 6,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    paddingHorizontal: 6,
  },
  errorText: {
    fontSize: 14,
    fontFamily: font.regular,
    color: '#DC3545',
    marginLeft: 8,
  },
  buttonWrapper: {
    marginBottom: 24,
    borderRadius: 16,
    overflow: 'hidden',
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
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontFamily: font.bold,
    fontWeight: '700',
    textAlign: 'center',
  },
  backToSignInButton: {
    paddingVertical: 20,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#455625',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backToSignInText: {
    color: '#455625',
    fontSize: 22,
    fontFamily: font.semibold,
    fontWeight: '600',
    textAlign: 'center',
  },
  // Success Screen Styles
  successContent: {
    flex: 1,
    paddingHorizontal: 60,
    paddingTop: 80,
    alignItems: 'center',
    maxWidth: 600,
    alignSelf: 'center',
    width: '100%',
  },
  successIconContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  successTitle: {
    fontSize: 32,
    fontFamily: font.bold,
    fontWeight: '700',
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
  },
  successDescription: {
    fontSize: 18,
    fontFamily: font.regular,
    color: '#666',
    textAlign: 'center',
    marginBottom: 10,
  },
  emailText: {
    fontSize: 20,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#455625',
    textAlign: 'center',
    marginBottom: 20,
  },
  successNote: {
    fontSize: 16,
    fontFamily: font.regular,
    color: '#999',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 40,
    paddingHorizontal: 30,
  },
  resendButton: {
    paddingVertical: 16,
    marginBottom: 32,
  },
  resendButtonText: {
    fontSize: 18,
    fontFamily: font.medium,
    color: '#455625',
    textDecorationLine: 'underline',
  },
});

export default ResetPassword;
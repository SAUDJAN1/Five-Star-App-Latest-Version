import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Platform,
  Dimensions,
  ScrollView,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { font } from '../Assets/fonts';
import LinearGradient from 'react-native-linear-gradient';
import Arrow from '../Assets/Images/Arrow.svg';

import Fivestarheaderlogo from '../Assets/Images/Fivestarheaderlogo.svg';
import User from '../Assets/Images/User.svg';
import Envelope from '../Assets/Images/Envelope.svg';
import Mobile from '../Assets/Images/mobile.svg';
import LockSimple from '../Assets/Images/LockSimple.svg';
import EyeClose from '../Assets/Images/EyeClosed.svg';
import { registerNewUser } from '../api/UserProfile';

const RegisterScreen = ({ navigation }) => {
  const [focusedInput, setFocusedInput] = useState(null);
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const [loading, setLoading] = useState(false);

  // Form fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { width: deviceWidth } = dimensions;
  const isTablet = deviceWidth >= 768;

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  const handleFocus = (inputName) => {
    setFocusedInput(inputName);
  };

  const handleBlur = () => {
    setFocusedInput(null);
  };

  const getInputStyle = (inputName) => {
    const baseStyles = isTablet ? tabletStyles : styles;
    return [
      baseStyles.inputWrapper,
      focusedInput === inputName && baseStyles.inputWrapperFocused
    ];
  };

  // ✅ Validate Email Format
  const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // ✅ Handle Registration
  const handleRegister = async () => {
    console.log('🚀 Register button pressed');

    // Validation
    if (!firstName.trim()) {
      Alert.alert('Validation Error', 'Please enter your first name');
      return;
    }
    if (!lastName.trim()) {
      Alert.alert('Validation Error', 'Please enter your last name');
      return;
    }
    if (!email.trim()) {
      Alert.alert('Validation Error', 'Please enter your email address');
      return;
    }
    if (!isValidEmail(email)) {
      Alert.alert('Validation Error', 'Please enter a valid email address');
      return;
    }
    if (!phoneNumber.trim()) {
      Alert.alert('Validation Error', 'Please enter your phone number');
      return;
    }
    if (!userName.trim()) {
      Alert.alert('Validation Error', 'Please enter a username');
      return;
    }
    if (userName.length < 3) {
      Alert.alert('Validation Error', 'Username must be at least 3 characters');
      return;
    }
    if (!password) {
      Alert.alert('Validation Error', 'Please enter a password');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Validation Error', 'Password must be at least 6 characters');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Validation Error', 'Passwords do not match');
      return;
    }

    // Prepare user data
    const userData = {
      userProfileId: 0,
      userFirstName: firstName.trim(),
      userLastName: lastName.trim(),
      userEmail: email.trim().toLowerCase(),
      phoneNumber: phoneNumber.trim(),
      userName: userName.trim(),
      userPassword: password,
    };

    console.log('📦 Sending user data to API:', userData);

    setLoading(true);
    try {
      // ✅ No token needed - SaveNewUser has [AllowAnonymous]
      const response = await registerNewUser(userData);
      console.log('✅ Registration success:', response.data);

      // Check response status
      if (response.data === 0) {
        Alert.alert('Registration Failed', 'Username or email already exists. Please try different credentials.');
        return;
      }

      // Save credentials to AsyncStorage
      await AsyncStorage.setItem('userEmail', email.trim().toLowerCase());
      await AsyncStorage.setItem('userName', userName.trim());
      console.log('💾 Saved credentials to AsyncStorage');

      // Success
      Alert.alert(
        'Registration Successful',
        'Your account has been created successfully! Please sign in.',
        [
          {
            text: 'Sign In',
            onPress: () => navigation.navigate('SignIn'),
          },
        ]
      );

    } catch (error) {
      console.log('❌ Registration failed:', error);

      let errorMessage = 'Something went wrong. Please try again.';

      if (error.response) {
        console.log('Error Status:', error.response.status);
        console.log('Error Data:', error.response.data);

        if (error.response.status === 400) {
          errorMessage = 'Invalid data. Please check your information.';
        } else if (error.response.status === 409) {
          errorMessage = 'Username or email already exists.';
        } else if (error.response.status === 500) {
          errorMessage = 'Server error. Please try again later.';
        }
      } else if (error.request) {
        errorMessage = 'Unable to connect to server. Please check your internet connection.';
      }

      Alert.alert('Registration Failed', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const currentStyles = isTablet ? tabletStyles : styles;

  return (
    <>
      <View
        style={[
          currentStyles.root,
          {
            marginTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
          },
        ]}
      >
        <StatusBar barStyle={'dark-content'} />

        <LinearGradient
          colors={['#000', '#000', '#000', '#000']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={currentStyles.header}
        >
          <View style={currentStyles.logoContainer}>
            <Fivestarheaderlogo width={isTablet ? 240 : 180} height={isTablet ? 50 : 37} />
          </View>
        </LinearGradient>

        <ScrollView
          contentContainerStyle={currentStyles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={currentStyles.introContainer}>
            <View style={currentStyles.introTextWrapper}>
              <Text style={currentStyles.introTitle}>Let's Set You Up</Text>
              <Text style={currentStyles.introDescription}>
                Create your account and enjoy exclusive offers, super-simple
                ordering, and fast delivery.
              </Text>
            </View>
          </View>

          <View style={currentStyles.form}>
            {/* First Name */}
            <View style={getInputStyle('firstName')}>
              <User width={isTablet ? 26 : 20} height={isTablet ? 26 : 20} />
              <TextInput
                style={currentStyles.input}
                placeholder="First Name"
                placeholderTextColor="#999"
                value={firstName}
                onChangeText={setFirstName}
                onFocus={() => handleFocus('firstName')}
                onBlur={handleBlur}
                autoCapitalize="words"
              />
            </View>

            {/* Last Name */}
            <View style={getInputStyle('lastName')}>
              <User width={isTablet ? 26 : 20} height={isTablet ? 26 : 20} />
              <TextInput
                style={currentStyles.input}
                placeholder="Last Name"
                placeholderTextColor="#999"
                value={lastName}
                onChangeText={setLastName}
                onFocus={() => handleFocus('lastName')}
                onBlur={handleBlur}
                autoCapitalize="words"
              />
            </View>

            {/* Email */}
            <View style={getInputStyle('email')}>
              <Envelope width={isTablet ? 28 : 24} height={isTablet ? 28 : 24} />
              <TextInput
                style={currentStyles.input}
                placeholder="Email Address"
                placeholderTextColor="#999"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                value={email}
                onChangeText={setEmail}
                onFocus={() => handleFocus('email')}
                onBlur={handleBlur}
              />
            </View>

            {/* Phone Number */}
            <View style={getInputStyle('phoneNumber')}>
              <Mobile width={isTablet ? 26 : 20} height={isTablet ? 28 : 22} />
              <TextInput
                style={currentStyles.input}
                placeholder="Phone Number"
                placeholderTextColor="#999"
                keyboardType="phone-pad"
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                onFocus={() => handleFocus('phoneNumber')}
                onBlur={handleBlur}
              />
            </View>

            {/* Username */}
            <View style={getInputStyle('userName')}>
              <User width={isTablet ? 26 : 20} height={isTablet ? 26 : 20} />
              <TextInput
                style={currentStyles.input}
                placeholder="Username"
                placeholderTextColor="#999"
                autoCapitalize="none"
                autoCorrect={false}
                value={userName}
                onChangeText={setUserName}
                onFocus={() => handleFocus('userName')}
                onBlur={handleBlur}
              />
            </View>

            {/* Password */}
            <View style={getInputStyle('password')}>
              <LockSimple width={isTablet ? 28 : 24} height={isTablet ? 28 : 24} />
              <TextInput
                style={currentStyles.input}
                placeholder="Choose Password"
                placeholderTextColor="#999"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                onFocus={() => handleFocus('password')}
                onBlur={handleBlur}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <EyeClose width={isTablet ? 22 : 18} height={isTablet ? 22 : 18} />
              </TouchableOpacity>
            </View>

            {/* Confirm Password */}
            <View style={getInputStyle('confirmPassword')}>
              <LockSimple width={isTablet ? 28 : 24} height={isTablet ? 28 : 24} />
              <TextInput
                style={currentStyles.input}
                placeholder="Confirm Password"
                placeholderTextColor="#999"
                secureTextEntry={!showConfirmPassword}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                onFocus={() => handleFocus('confirmPassword')}
                onBlur={handleBlur}
              />
              <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                <EyeClose width={isTablet ? 22 : 18} height={isTablet ? 22 : 18} />
              </TouchableOpacity>
            </View>

            {/* Register Button */}
            <TouchableOpacity
              onPress={handleRegister}
              disabled={loading}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={loading ? ['#666', '#666'] : ['#000', '#000']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={currentStyles.registerButton}
              >
                <View style={currentStyles.registerButtonContent}>
                  <Text style={currentStyles.registerText}>
                    {loading ? 'Registering...' : 'Register'}
                  </Text>
                  {!loading && <Arrow width={isTablet ? 30 : 24} height={isTablet ? 30 : 24} />}
                </View>
              </LinearGradient>
            </TouchableOpacity>

            <View style={currentStyles.footer}>
              <Text style={currentStyles.footerText}>Already a member? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('SignIn')}>
                <Text style={currentStyles.signInLink}>Sign In</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </View>
    </>
  );
};

// ==========================================
// MOBILE STYLES
// ==========================================
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 30,
  },
  header: {
    height: 100,
    borderBottomLeftRadius: 50,
    borderBottomRightRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  logoContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  introContainer: {
    width: '90%',
    alignSelf: 'center',
    marginTop: 20,
  },
  introTextWrapper: {
    width: '100%',
  },
  introTitle: {
    textAlign: 'center',
    fontFamily: font.semibold,
    fontSize: 25,
    fontWeight: '600',
    color: '#000',
  },
  introDescription: {
    width: '85%',
    alignSelf: 'center',
    textAlign: 'center',
    fontWeight: '400',
    marginTop: 10,
    fontFamily: font.regular,
    fontSize: 14,
    color: '#3D3D3D',
  },
  form: {
    paddingHorizontal: 20,
    paddingTop: 20,
    width: '90%',
    alignSelf: 'center',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 15,
    marginBottom: 12,
    gap: 6,
    paddingHorizontal: 10,
    backgroundColor: '#E8E8E8',
  },
  inputWrapperFocused: {
    borderColor: '#648F00',
    borderWidth: 1,
  },
  input: {
    flex: 1,
    height: 40,
    fontSize: 14,
    fontFamily: font.regular,
    color: '#616161',
    fontWeight: '400'
  },
  registerButton: {
    height: 40,
    width: '100%',
    borderRadius: 13,
    paddingHorizontal: 16,
    justifyContent: 'center',
    marginTop: 5,
  },
  registerButtonContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  registerText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
    fontFamily: font.semibold,
    paddingHorizontal: 20,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  footerText: {
    color: 'black',
    fontSize: 14,
    fontFamily: font.regular,
    fontWeight: '400'
  },
  signInLink: {
    color: '#0285FF',
    fontSize: 14,
    fontFamily: font.regular,
    fontWeight: '400',
  },
});

// ==========================================
// TABLET STYLES
// ==========================================
const tabletStyles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 40,
  },
  header: {
    height: 140,
    borderBottomLeftRadius: 60,
    borderBottomRightRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  logoContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 25,
  },
  introContainer: {
    width: '80%',
    maxWidth: 600,
    alignSelf: 'center',
    marginTop: 30,
    marginBottom: 20,
  },
  introTextWrapper: {
    width: '100%',
  },
  introTitle: {
    textAlign: 'center',
    fontFamily: font.semibold,
    fontSize: 36,
    fontWeight: '600',
    color: '#333',
  },
  introDescription: {
    width: '90%',
    alignSelf: 'center',
    textAlign: 'center',
    marginTop: 15,
    fontFamily: font.regular,
    fontSize: 18,
    lineHeight: 26,
    color: '#666',
  },
  form: {
    paddingHorizontal: 40,
    paddingTop: 30,
    width: '80%',
    maxWidth: 600,
    alignSelf: 'center',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: '#ccc',
    borderWidth: 1.5,
    borderRadius: 20,
    marginBottom: 18,
    gap: 10,
    paddingHorizontal: 18,
    backgroundColor: '#E8E8E8',
    height: 60,
  },
  inputWrapperFocused: {
    borderColor: '#648F00',
    borderWidth: 2,
    backgroundColor: '#F5F5F5',
  },
  input: {
    flex: 1,
    height: 60,
    fontSize: 18,
    fontFamily: font.regular,
    color: '#333',
  },
  registerButton: {
    height: 60,
    width: '100%',
    borderRadius: 18,
    paddingHorizontal: 25,
    justifyContent: 'center',
    marginTop: 10,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.2,
        shadowRadius: 5,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  registerButtonContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  registerText: {
    color: '#fff',
    fontSize: 26,
    fontFamily: font.semibold,
    fontWeight: '600',
    paddingHorizontal: 25,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 30,
  },
  footerText: {
    color: 'black',
    fontSize: 18,
    fontFamily: font.regular,
  },
  signInLink: {
    color: '#0285FF',
    fontSize: 18,
    fontFamily: font.semibold,
  },
});

export default RegisterScreen;

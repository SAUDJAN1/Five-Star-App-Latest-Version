import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StatusBar,
  Platform,
  Dimensions,
  ScrollView,
  Alert,
  StyleSheet,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { font } from '../Assets/fonts';
import LinearGradient from 'react-native-linear-gradient';
import Fivestarheaderlogo from '../Assets/Images/Fivestarheaderlogo.svg';
import User from '../Assets/Images/User.svg';
import LockSimple from '../Assets/Images/LockSimple.svg';
import EyeClose from '../Assets/Images/EyeClosed.svg';
import Arrow from '../Assets/Images/Arrow.svg';

import { loginUser, getToken } from '../api/UserProfile';  // ✅ Added getToken
import { useCart } from '../Context/CartContext';

const SignIn = ({ navigation }) => {
  const [focusedInput, setFocusedInput] = useState(null);
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);

  const { width: deviceWidth } = dimensions;
  const isTablet = deviceWidth >= 768;

  const { setCurrentUser } = useCart();

  // Load saved login if Remember Me was checked
  useEffect(() => {
    const loadSavedLogin = async () => {
      try {
        const savedRemember = await AsyncStorage.getItem('rememberMe');
        if (savedRemember === 'true') {
          const savedUsername = await AsyncStorage.getItem('username');
          const savedPassword = await AsyncStorage.getItem('password');

          if (savedUsername) setUsername(savedUsername);
          if (savedPassword) setPassword(savedPassword);
          setRememberMe(true);
        }
      } catch (e) {
        console.log('Failed to load saved data', e);
      }
    };

    loadSavedLogin();
  }, []);

  // Orientation listener
  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  const handleFocus = (inputName) => setFocusedInput(inputName);
  const handleBlur = () => setFocusedInput(null);
  const togglePasswordVisibility = () => setShowPassword(!showPassword);

  const getInputStyle = (inputName) => {
    const base = isTablet ? tabletStyles : styles;
    return [
      base.inputWrapper,
      focusedInput === inputName && base.inputWrapperFocused,
    ];
  };

  const currentStyles = isTablet ? tabletStyles : styles;

  // ✅ Handle Login Function - Updated with JWT Token
const handleLogin = async () => {
  if (!username || !password) {
    Alert.alert('Missing Info', 'Please enter both username and password.');
    return;
  }

  setLoading(true);

  try {
    // ✅ Step 1: Clear old token first
    await AsyncStorage.removeItem('jwtToken');
    console.log('🗑️ Old token cleared');

    // ✅ Step 2: Get fresh JWT Token
    console.log('🔑 Getting fresh JWT token...');
    const token = await getToken(username);
    console.log('✅ Fresh token obtained:', token ? 'Yes' : 'No');

    // ✅ Step 3: SAVE THE TOKEN TO ASYNCSTORAGE - THIS WAS MISSING!
    if (token) {
      await AsyncStorage.setItem('jwtToken', token);
      console.log('💾 Token saved to AsyncStorage');
    }

    // ✅ Step 4: Login with fresh token
    console.log('🔐 Logging in...');
    const response = await loginUser(username, password);
    console.log('✅ Login Response:', response);

    if (response.status === 200 && Array.isArray(response.data) && response.data.length > 0) {
      const user = response.data[0];

      // Check if login was successful (ReturnStatus check)
      if (user.ReturnStatus === 0 || user.returnStatus === 0) {
        Alert.alert('Login Failed', 'Invalid username or password');
        setLoading(false);
        return;
      }

      // Save or clear login credentials
      if (rememberMe) {
        await AsyncStorage.setItem('username', username);
        await AsyncStorage.setItem('password', password);
        await AsyncStorage.setItem('rememberMe', 'true');
      } else {
        await AsyncStorage.removeItem('username');
        await AsyncStorage.removeItem('password');
        await AsyncStorage.setItem('rememberMe', 'false');
      }

      // Save user data to AsyncStorage
      await AsyncStorage.setItem('userData', JSON.stringify(user));
      await AsyncStorage.setItem('userProfileId', String(user.userProfileId));
      await AsyncStorage.setItem('userEmail', user.userEmail || '');
      await AsyncStorage.setItem('userName', user.userName || '');

      // Set current user in context
      setCurrentUser(user.userName || username);

      console.log('✅ Login successful! User:', user.userFirstName || user.userName);
      Alert.alert('Welcome', `Welcome back, ${user.userFirstName || user.userName || 'User'}!`);
      navigation.replace('BottomTabs');
    } else {
      Alert.alert('Login Failed', 'Invalid username or password');
    }
  } catch (error) {
    console.log('❌ Login Error:', error);
    
    if (error.response) {
      console.log('Error Status:', error.response.status);
      console.log('Error Data:', error.response.data);
      
      if (error.response.status === 401) {
        // ✅ Try one more time with brand new token
        console.log('🔄 401 Error - Retrying with new token...');
        try {
          await AsyncStorage.removeItem('jwtToken');
          const newToken = await getToken(username + Date.now());
          console.log('🔑 New token generated for retry');
          
          // ✅ SAVE NEW TOKEN TOO!
          if (newToken) {
            await AsyncStorage.setItem('jwtToken', newToken);
            console.log('💾 New token saved to AsyncStorage');
          }
          
          const retryResponse = await loginUser(username, password);
          
          if (retryResponse.status === 200 && retryResponse.data?.length > 0) {
            const user = retryResponse.data[0];
            if (user.ReturnStatus !== 0) {
              await AsyncStorage.setItem('userData', JSON.stringify(user));
              await AsyncStorage.setItem('userProfileId', String(user.userProfileId));
              setCurrentUser(user.userName || username);
              Alert.alert('Welcome', `Welcome back, ${user.userFirstName || 'User'}!`);
              navigation.replace('BottomTabs');
              return;
            }
          }
        } catch (retryError) {
          console.log('❌ Retry also failed:', retryError);
        }
        
        Alert.alert('Authentication Error', 'Invalid credentials or session expired. Please try again.');
      } else {
        Alert.alert('Error', 'Something went wrong. Please try again.');
      }
    } else if (error.request) {
      Alert.alert('Network Error', 'Unable to connect to server. Please check your internet connection.');
    } else {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    }
  } finally {
    setLoading(false);
  }
};
  return (
    <View
      style={[
        currentStyles.root,
        {
          marginTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
        },
      ]}
    >
      <StatusBar barStyle="dark-content" translucent={false} />

      <LinearGradient
        colors={['#000', '#000', '#000', '#000']}
        start={{ x: 0, y: 1 }}
        end={{ x: 1, y: 0 }}
        style={currentStyles.header}
      >
        <View style={currentStyles.logoContainer}>
          <Fivestarheaderlogo width={isTablet ? 240 : 180} height={isTablet ? 50 : 37} />
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={currentStyles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={currentStyles.welcomeContainer}>
          <Text style={currentStyles.welcomeTitle}>Welcome Back</Text>
          <Text style={currentStyles.welcomeDescription}>
            Sign in to your store account and keep shopping with exclusive offers
            and super-simple ordering.
          </Text>
        </View>

        <View style={currentStyles.form}>
          {/* Username */}
          <View style={getInputStyle('username')}>
            <User width={isTablet ? 28 : 24} height={isTablet ? 28 : 24} />
            <TextInput
              style={currentStyles.input}
              placeholder="Username"
              placeholderTextColor="#999"
              autoCapitalize="none"
              value={username}
              onChangeText={setUsername}
              onFocus={() => handleFocus('username')}
              onBlur={handleBlur}
            />
          </View>

          {/* Password */}
          <View style={getInputStyle('password')}>
            <LockSimple width={isTablet ? 28 : 24} height={isTablet ? 28 : 24} />
            <TextInput
              style={currentStyles.input}
              placeholder="Enter Password"
              placeholderTextColor="#999"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
              onFocus={() => handleFocus('password')}
              onBlur={handleBlur}
            />
            <TouchableOpacity onPress={togglePasswordVisibility}>
              <EyeClose width={isTablet ? 22 : 18} height={isTablet ? 22 : 18} />
            </TouchableOpacity>
          </View>

          {/* Forgot Password */}
          <View style={currentStyles.forgotPasswordContainer}>
            <TouchableOpacity onPress={() => navigation.navigate('ResetPassword')}>
              <Text style={currentStyles.forgotPasswordText}>Forgot Password</Text>
            </TouchableOpacity>
          </View>

          {/* SIGN IN BUTTON */}
          <TouchableOpacity onPress={handleLogin} disabled={loading}>
            <LinearGradient
              colors={['#000', '#000']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={currentStyles.signInButton}
            >
              <View style={currentStyles.signInButtonContent}>
                <Text style={currentStyles.signInText}>
                  {loading ? 'Signing In...' : 'Sign In'}
                </Text>
                {!loading && <Arrow width={isTablet ? 30 : 24} height={isTablet ? 30 : 24} />}
              </View>
            </LinearGradient>
          </TouchableOpacity>

          {/* Remember Me */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 12 }}>
            <TouchableOpacity
              onPress={() => setRememberMe(prev => !prev)}
              style={{
                width: 22,
                height: 22,
                borderWidth: 2,
                borderColor: '#000',
                backgroundColor: rememberMe ? 'black' : 'transparent',
                justifyContent: 'center',
                alignItems: 'center',
                borderRadius: 4,
                marginRight: 10,
              }}
            >
              {rememberMe && <Text style={{ color: '#fff', fontSize: 12 }}>✓</Text>}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setRememberMe(prev => !prev)}>
              <Text style={{ fontSize: 14, color: '#333' }}>Remember Me</Text>
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View style={currentStyles.footer}>
            <Text style={currentStyles.footerText}>Don't have an Account ? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={currentStyles.signInLink}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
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
  welcomeContainer: {
    width: 299,
    height: 102,
    marginTop: 114,
    marginHorizontal: 'auto',
  },
  welcomeTitle: {
    fontFamily: font.semibold,
    fontWeight: '600',
    fontSize: 28,
    textAlign: 'center',
    color: "black"
  },
  welcomeDescription: {
    fontFamily: font.regular,
    fontWeight: '400',
    fontSize: 14,
    textAlign: 'center',
    color: "#3D3D3D"
  },
  form: {
    paddingHorizontal: 20,
    paddingTop: 30,
    width: '90%',
    alignSelf: 'center',
    marginTop: -15,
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
    fontWeight: '400',
    color: '#3D3D3D',
  },
  forgotPasswordContainer: {
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    marginTop: -8,
  },
  forgotPasswordText: {
    fontFamily: font.regular,
    color: '#0285FF',
    fontWeight: '400',
    fontSize: 12,
  },
  signInButton: {
    height: 40,
    width: '100%',
    borderRadius: 13,
    paddingHorizontal: 16,
    justifyContent: 'center',
    marginTop: 5,
  },
  signInButtonContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  signInText: {
    marginLeft: -10,
    color: '#fff',
    fontSize: 18,
    fontFamily: font.semibold,
    fontWeight: '600',
    paddingHorizontal: 20,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  footerText: {
    fontFamily: font.regular,
    color: 'black',
    fontSize: 14,
    fontWeight: '400',
  },
  signInLink: {
    fontFamily: font.regular,
    color: '#0285FF',
    fontSize: 14,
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
    paddingVertical: 50,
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
  welcomeContainer: {
    width: '80%',
    maxWidth: 600,
    marginTop: 10,
    marginHorizontal: 'auto',
    alignSelf: 'center',
  },
  welcomeTitle: {
    fontFamily: font.semibold,
    fontWeight: '700',
    fontSize: 40,
    textAlign: 'center',
    color: 'black',
    marginBottom: 15,
  },
  welcomeDescription: {
    fontFamily: font.regular,
    fontWeight: '600',
    textAlign: 'center',
    fontSize: 25,
    lineHeight: 33,
    color: '#3D3D3D',
  },
  form: {
    paddingHorizontal: 40,
    paddingTop: 40,
    width: '80%',
    maxWidth: 600,
    alignSelf: 'center',
    marginTop: 20,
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
    fontSize: 22,
    fontFamily: font.regular,
    fontWeight: '600',
    color: '#3D3D3D',
  },
  forgotPasswordContainer: {
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    marginTop: -8,
    marginBottom: 5,
  },
  forgotPasswordText: {
    fontFamily: font.regular,
    color: '#0285FF',
    fontWeight: '600',
    fontSize: 26,
  },
  signInButton: {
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
  signInButtonContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  signInText: {
    marginLeft: -10,
    color: '#fff',
    fontSize: 26,
    fontFamily: font.semibold,
    fontWeight: '1000',
    paddingHorizontal: 25,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 30,
  },
  footerText: {
    fontFamily: font.regular,
    color: 'black',
    fontSize: 26,
    fontWeight: '600',
  },
  signInLink: {
    fontFamily: font.regular,
    color: '#0285FF',
    fontSize: 26,
    fontWeight: '600',
  },
});

export default SignIn;
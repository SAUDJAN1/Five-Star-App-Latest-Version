import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL, UserProfile } from '../constant/constant';

// ✅ Step 1: Get Token (call before login)
export const getToken = async (randomString = 'app') => {
  const url = `${BASE_URL}/${UserProfile}/TokenGeneration`;
  console.log('🔑 [GET TOKEN]:', url);

  try {
    const response = await axios.get(url, {
      params: { randome: randomString },
      timeout: 30000,
    });

    if (response.data) {
      await AsyncStorage.setItem('jwtToken', response.data);
      console.log('✅ Token saved to AsyncStorage');
      return response.data;
    }
    throw new Error('No token received');
  } catch (error) {
    console.error('❌ Failed to get token:', error.message);
    throw error;
  }
};

// ✅ Helper: Get valid token from storage or generate new one
export const getValidToken = async () => {
  let token = await AsyncStorage.getItem('jwtToken');

  if (!token) {
    console.log('🔄 No token found, generating new one...');
    token = await getToken('app');
  }

  return token;
};

// ✅ Registration API - No token needed (AllowAnonymous)
export const registerNewUser = async (userData) => {
  const url = `${BASE_URL}/${UserProfile}/SaveNewUser`;
  console.log('🌐 [REGISTER API] POST:', url);
  console.log('📦 [PAYLOAD]:', userData);

  try {
    const response = await axios.post(url, userData, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 100000,
    });

    console.log('✅ [REGISTER SUCCESS] Status:', response.status);
    console.log('✅ [REGISTER SUCCESS] Data:', response.data);
    return response;
  } catch (error) {
    if (error.response) {
      console.error('❌ [REGISTER ERROR]');
      console.error('Status:', error.response.status);
      console.error('Data:', JSON.stringify(error.response.data, null, 2));
    } else if (error.request) {
      console.error('❌ [REGISTER NO RESPONSE]');
    } else {
      console.error('❌ [REGISTER ERROR]:', error.message);
    }
    throw error;
  }
};

// ✅ Login API - Always get FRESH token, then login
export const loginUser = async (username, password) => {
  const url = `${BASE_URL}/${UserProfile}/Login`;
  console.log('🌐 [LOGIN API] GET:', url);

  try {
    // ✅ Step 1: Always get a FRESH token (not from cache)
    console.log('🔑 Getting fresh token...');
    const token = await getToken(username);  // Fresh token, not cached
    console.log('🔑 Fresh token obtained');

    // ✅ Step 2: Call login with token in header
    const response = await axios.get(url, {
      params: {
        username: username,
        password: password,
      },
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      timeout: 30000,
    });

    console.log('✅ [LOGIN SUCCESS] Status:', response.status);
    console.log('✅ [LOGIN SUCCESS] Data:', response.data);

    // Step 3: Save user data
    if (response.data && response.data.length > 0) {
      const user = response.data[0];
      await AsyncStorage.setItem('userData', JSON.stringify(user));
      console.log('💾 User data saved');
    }

    return response;
  } catch (error) {
    if (error.response) {
      console.error('❌ [LOGIN ERROR]');
      console.error('Status:', error.response.status);
      console.error('Data:', JSON.stringify(error.response.data, null, 2));
    } else if (error.request) {
      console.error('❌ [LOGIN NO RESPONSE]');
    } else {
      console.error('❌ [LOGIN ERROR]:', error.message);
    }
    throw error;
  }
};

// ✅ Password Recovery - Needs token
export const recoverPassword = async (userEmail) => {
  const url = `${BASE_URL}/${UserProfile}/RecoverPassword`;
  console.log('🌐 [RECOVER PASSWORD] GET:', url);

  try {
    const token = await getValidToken();

    const response = await axios.get(url, {
      params: { userEmail },
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      timeout: 30000,
    });

    console.log('✅ [RECOVER SUCCESS]:', response.data);
    return response;
  } catch (error) {
    console.error('❌ [RECOVER ERROR]:', error.message);
    throw error;
  }
};

// ✅ Get Miles - Needs token
export const getMiles = async (postCode) => {
  const url = `${BASE_URL}/${UserProfile}/GetMiles`;
  console.log('🌐 [GET MILES] GET:', url);

  try {
    const token = await getValidToken();

    const response = await axios.get(url, {
      params: { PostCode: postCode },
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      timeout: 30000,
    });

    console.log('✅ [GET MILES SUCCESS]:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ [GET MILES ERROR]:', error.message);
    throw error;
  }
};

// ✅ Get Address - Needs token
export const getAddress = async (postCode) => {
  const url = `${BASE_URL}/${UserProfile}/GetAddress`;
  console.log('🌐 [GET ADDRESS] GET:', url);

  try {
    const token = await getValidToken();

    const response = await axios.get(url, {
      params: { PostCode: postCode },
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      timeout: 30000,
    });

    console.log('✅ [GET ADDRESS SUCCESS]:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ [GET ADDRESS ERROR]:', error.message);
    throw error;
  }
};

// ✅ Get Delivery Charges - Needs token
export const getDeliveryCharges = async (postCode, miles, totalBill) => {
  const url = `${BASE_URL}/${UserProfile}/GetDeliveryCharges`;
  console.log('🌐 [GET DELIVERY CHARGES] GET:', url);

  try {
    const token = await getValidToken();

    const response = await axios.get(url, {
      params: {
        PostCode: postCode,
        Miles: miles,
        TotalBill: totalBill,
      },
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      timeout: 30000,
    });

    console.log('✅ [GET DELIVERY CHARGES SUCCESS]:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ [GET DELIVERY CHARGES ERROR]:', error.message);
    throw error;
  }
};

// ✅ Logout - Clear all tokens and data
export const logoutUser = async () => {
  try {
    await AsyncStorage.removeItem('jwtToken');
    await AsyncStorage.removeItem('userData');
    console.log('✅ User logged out, tokens cleared');
  } catch (error) {
    console.error('❌ Logout error:', error.message);
  }
};
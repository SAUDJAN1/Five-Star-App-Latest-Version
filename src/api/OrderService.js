import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL } from '../constant/constant.js';

// Helper to get token
const getAuthHeaders = async () => {
  const token = await AsyncStorage.getItem('jwtToken');
  if (!token) {
    throw new Error('Please login first');
  }
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
};

// 🔒 Save Order - Requires Login
export const saveOrder = async (orderData) => {
  try {
    const headers = await getAuthHeaders();
    const response = await axios.post(`${BASE_URL}/Shop/SaveOrder`, orderData, {
      headers,
      timeout: 30000,
    });
    console.log('✅ Order saved:', response.data);
    return response.data;
  } catch (error) {
    console.log('❌ Save Order Error:', error.message);
    throw error;
  }
};

// 🔒 Get User Orders - Requires Login
export const getUserOrders = async (userID) => {
  try {
    const headers = await getAuthHeaders();
    const response = await axios.get(`${BASE_URL}/Shop/GetUserOrders`, {
      params: { userID },
      headers,
      timeout: 30000,
    });
    console.log('✅ User orders fetched:', response.data.length, 'orders');
    return response.data;
  } catch (error) {
    console.log('❌ Get Orders Error:', error.message);
    throw error;
  }
};

// 🔒 Get Single Order - Requires Login
export const getOrder = async (orderID) => {
  try {
    const headers = await getAuthHeaders();
    const response = await axios.get(`${BASE_URL}/Shop/GetOrder`, {
      params: { orderID },
      headers,
      timeout: 30000,
    });
    return response.data;
  } catch (error) {
    console.log('❌ Get Order Error:', error.message);
    throw error;
  }
};

// 🔒 Get Order Total - Requires Login
export const getOrderTotal = async (orderID) => {
  try {
    const headers = await getAuthHeaders();
    const response = await axios.get(`${BASE_URL}/Shop/GetOrderTotalAmount`, {
      params: { orderID },
      headers,
      timeout: 30000,
    });
    return response.data;
  } catch (error) {
    console.log('❌ Get Order Total Error:', error.message);
    throw error;
  }
};

// ✅ Get Product By ID - Uses existing API (no backend changes needed)
export const getProductById = async (productID) => {
  try {
    const response = await axios.get(`${BASE_URL}/Shop/GetProducts_ByID`, {
      params: { productID: productID.toString() },
      timeout: 15000,
    });
    return response.data;
  } catch (error) {
    console.log('❌ Get Product By ID Error:', error.message);
    return null;
  }
};

// ✅ Get All Payment Methods
export const getAllPaymentMethods = async () => {
  try {
    const response = await axios.get(`${BASE_URL}/Shop/GetAllPaymetMethods`, {
      timeout: 30000,
    });
    console.log('✅ Payment methods fetched:', response.data);
    return response.data;
  } catch (error) {
    console.log('❌ Get Payment Methods Error:', error.message);
    throw error;
  }
};

// ✅ Get PayPal Config
export const getPayPalConfig = async () => {
  try {
    const paymentMethods = await getAllPaymentMethods();
    const paypal = paymentMethods.find(
      p => p.paymentMethodID === 2 || 
           p.paymentMethodName.toLowerCase().includes('paypal')
    );
    
    if (!paypal) {
      throw new Error('PayPal not configured');
    }
    
    console.log('✅ PayPal config found:', paypal.paymentMethodName);
    return paypal;
  } catch (error) {
    console.log('❌ Get PayPal Config Error:', error.message);
    throw error;
  }
};

// 🔒 Check Miles Availability - Requires auth
export const checkMilesAvailability = async (postCode) => {
  try {
    const cleanPostCode = postCode.trim().replace(/\s+/g, ' ');
    console.log('🚀 Checking miles for post code:', cleanPostCode);

    const headers = await getAuthHeaders();

    const response = await axios.get(`${BASE_URL}/UserProfile/GetMiles`, {
      params: { PostCode: cleanPostCode },
      headers,
      timeout: 30000,
    });

    console.log('✅ GetMiles Response:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ GetMiles Error:', error);
    throw error;
  }
};

// 🔒 Get Address Details - Requires auth
export const getAddressDetails = async (postCode) => {
  try {
    console.log('🚀 Getting address for post code:', postCode);

    const headers = await getAuthHeaders();

    const response = await axios.get(`${BASE_URL}/UserProfile/GetAddress`, {
      params: { PostCode: postCode },
      headers,
      timeout: 30000,
    });

    console.log('✅ GetAddress Response:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ GetAddress Error:', error);

    if (error.response?.status === 401) {
      console.warn('⚠️ Token expired or invalid, returning empty array');
      return [];
    }

    if (error.response) {
      console.warn(`⚠️ GetAddress returned ${error.response.status}, returning empty array`);
      return [];
    }
    throw error;
  }
};

// 🔒 Get Delivery Charges - Requires auth
export const getDeliveryCharges = async (postCode, miles, totalBill) => {
  try {
    console.log('🚀 Getting delivery charges:', { postCode, miles, totalBill });

    const headers = await getAuthHeaders();

    const response = await axios.get(`${BASE_URL}/UserProfile/GetDeliveryCharges`, {
      params: {
        PostCode: postCode,
        Miles: miles,
        TotalBill: totalBill,
      },
      headers,
      timeout: 30000,
    });

    console.log('✅ GetDeliveryCharges Response:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ GetDeliveryCharges Error:', error);

    if (error.response && (error.response.status === 401 || error.response.status === 500)) {
      console.warn(`⚠️ GetDeliveryCharges returned ${error.response.status}, defaulting to 0`);
      return 0;
    }
    throw error;
  }
};
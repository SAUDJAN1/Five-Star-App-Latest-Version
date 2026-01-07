import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL, UserProfile } from '../constant/constant';

// Create axios instance
const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ✅ Automatically add token to every request
apiClient.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('jwtToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log('🌐 [REQUEST]', config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ✅ Handle 401 errors (token expired)
apiClient.interceptors.response.use(
  (response) => {
    console.log('✅ [RESPONSE]', response.status);
    return response;
  },
  async (error) => {
    if (error.response?.status === 401) {
      console.log('🔄 Token expired, generating new one...');
      
      // Generate new token
      try {
        const tokenResponse = await axios.get(
          `${BASE_URL}/${UserProfile}/TokenGeneration`,
          { params: { randome: 'refresh' } }
        );
        
        if (tokenResponse.data) {
          await AsyncStorage.setItem('jwtToken', tokenResponse.data);
          
          // Retry the original request with new token
          error.config.headers.Authorization = `Bearer ${tokenResponse.data}`;
          return axios(error.config);
        }
      } catch (tokenError) {
        console.error('❌ Token refresh failed');
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
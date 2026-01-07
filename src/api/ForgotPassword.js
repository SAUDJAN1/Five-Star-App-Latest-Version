import axios from 'axios';
import { BASE_URL } from '../constant/constant';

// ✅ Request password recovery - sends email with password
export const RecoverPassword = async (email) => {
  try {
    const response = await axios.get(`${BASE_URL}/UserProfile/RecoverPassword`, {
      params: { userEmail: email }
    });
    console.log('✅ Password recovery response:', response.data);
    return response;
  } catch (error) {
    console.error('❌ Password recovery error:', error);
    throw error;
  }
};
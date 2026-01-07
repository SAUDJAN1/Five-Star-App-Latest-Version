import axios from 'axios';
import { BASE_URL } from '../constant/constant.js';

const GetNewArrivalProducts = async () => {
  console.log('🔄 Fetching new arrival products...');
  
  try {
    const response = await axios.get(`${BASE_URL}/Shop/GetNewArrivalProducts`, {
      timeout: 30000,
    });
    
    console.log('✅ New Arrival Products fetched:', response.data.length, 'items');
    return response;
  } catch (error) {
    console.log('❌ Error:', error.message);
    throw error;
  }
};

export { GetNewArrivalProducts };
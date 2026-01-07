import axios from 'axios';
import { BASE_URL } from '../constant/constant.js';

const GetAllCategories = async () => {
  console.log('🔄 Fetching categories...');
  
  try {
    const response = await axios.get(`${BASE_URL}/Shop/GetAllCategories`, {
      timeout: 30000,
    });
    
    console.log('✅ Categories fetched:', response.data.length, 'items');
    return response;
  } catch (error) {
    console.log('❌ Error:', error.message);
    throw error;
  }
};

export { GetAllCategories };
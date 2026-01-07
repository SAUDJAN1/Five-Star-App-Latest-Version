import axios from 'axios';
import { BASE_URL } from '../constant/constant.js';

const GetAllProductBrands = async () => {
  try {
    const response = await axios.get(`${BASE_URL}/Shop/MenuAllBrands`);
    console.log('✅ Saud data brand product:', response.data);
    return response; // 👈 return response here
  } catch (error) {
    console.log('❌ Error in Fetching GetAllbrands API:', error);
    throw error; // 👈 rethrow so handleViewAll can catch it
  }
};

export { GetAllProductBrands };
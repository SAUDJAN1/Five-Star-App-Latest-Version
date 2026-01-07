import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Dimensions,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { font } from '../Assets/fonts';
import MenuLogo from '../Assets/Images/MenuLogo.png';

import Mbrandlogo from '../Assets/Images/mbrandlogo.svg';
import Moffer from '../Assets/Images/moffer.svg';
import Maccount from '../Assets/Images/maccount.svg';
import Mfavourite from '../Assets/Images/mfavourite';
import Mrecent from '../Assets/Images/mrecent';
import Mstocklist from '../Assets/Images/mstocklist';
import Msetting from '../Assets/Images/msetting';
import Mlogout from '../Assets/Images/mlogout';
import Mhelp from '../Assets/Images/mhelp';
import Mcategories from '../Assets/Images/mcategories';

const {width: deviceWidth, height: deviceHeight} = Dimensions.get('window');
const baseWidth = 375;
const baseHeight = 667;
const scaleWidth = deviceWidth / baseWidth;
const scaleHeight = deviceHeight / baseHeight;
const scale = Math.min(scaleWidth, scaleHeight);

import {GetAllCategories} from '../api/Product-categories.js';
import {GetNewArrivalProducts} from '../api/GetNewArrival_Products.js';
import {GetAllProductBrands} from '../api/Allproductbrand.js';

const Menu = ({ navigation }) => {
  const { t } = useTranslation();

  const handleViewAll = async () => {
    try {
      console.log('🚀 Fetching categories...');
      const response = await GetAllCategories();
      console.log('✅ Categories fetched:', response?.data);
  
      navigation.navigate('Categories', { 
        categories: response?.data || [] 
      });
    } catch (error) {
      console.error('❌ Error fetching categories:', error);
      Alert.alert('Error', 'Failed to fetch categories. Please try again later.');
    }
  };

  const handleViewAllNewArrivals = async () => {
    try {
      console.log('🚀 Fetching new arrival products...');
      const response = await GetNewArrivalProducts();
      console.log('✅ New Arrival Products fetched:', response?.data);
  
      navigation.navigate('Browse', {
        newArrivals: response?.data || [],
      });
    } catch (error) {
      console.error('❌ Error fetching new arrivals:', error);
      Alert.alert('Error', 'Failed to fetch new arrival products. Please try again later.');
    }
  };

  const handleViewAllBrands = async () => {
    try {
      console.log('🚀 Fetching brands...');
      const response = await GetAllProductBrands();
      console.log('✅ Brands fetched:', response?.data);
  
      navigation.navigate('Brands', { 
        brands: response?.data || [] 
      });
    } catch (error) {
      console.error('❌ Error fetching brands:', error);
      Alert.alert('Error', 'Failed to fetch brands. Please try again later.');
    }
  };

  const [dimensions, setDimensions] = useState(Dimensions.get('window'));

  const { width: screenWidth, height: screenHeight } = dimensions;
  const isTablet = screenWidth >= 768;
  const isLandscape = screenWidth > screenHeight;

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  const handleMenuItemPress = itemId => {
    console.log('Menu item pressed:', itemId);
  };

  const currentStyles = isTablet 
    ? (isLandscape ? landscapeStyles : tabletStyles) 
    : styles;

  return (
    <SafeAreaView style={currentStyles.container}>
      <LinearGradient
        colors={['#000000', '#000000', '#000000']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={currentStyles.header}
      >
        <View style={currentStyles.profileSection}>
          <View style={currentStyles.profileImageContainer}>
            <View style={currentStyles.logoContainer}>
              <Image
                source={MenuLogo}
                style={isTablet ? {
                  width: 100,
                  height: 100,
                  borderRadius: 50,
                  backgroundColor: 'white',
                } : {
                  width: 73,
                  height: 73,
                  borderRadius: 50,
                  backgroundColor: 'white',
                }}
                resizeMode="contain"
              />
            </View>
          </View>
          <View style={currentStyles.profileInfo}>
            <Text style={currentStyles.storeName}>Spice & Grill</Text>
            <Text style={currentStyles.storeEmail}>spicegrill@example.com</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        style={currentStyles.content}
        contentContainerStyle={isTablet ? currentStyles.scrollContent : { paddingBottom: 80 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={currentStyles.section}>
          <Text style={currentStyles.sectionTitle}>{t('shopBy')}</Text>

          <TouchableOpacity
            style={currentStyles.menuItem}
            onPress={handleViewAll}
          >
            <Mcategories
              width={isTablet ? 26 : 20}
              height={isTablet ? 26 : 20}
              fill="#648F00"
              style={{ marginRight: isTablet ? 18 : 13 }}
            />
            <Text style={currentStyles.menuItemText}>{t('categories')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={currentStyles.menuItem}
            onPress={handleViewAllBrands}
          >
            <Mbrandlogo
              width={isTablet ? 26 : 20}
              height={isTablet ? 26 : 20}
              fill="#648F00"
              style={{ marginRight: isTablet ? 18 : 13 }}
            />
            <Text style={currentStyles.menuItemText}>{t('brands')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={currentStyles.menuItem}
            onPress={() => navigation.navigate('Offers')}
          >
            <Moffer
              width={isTablet ? 26 : 20}
              height={isTablet ? 26 : 20}
              fill="#648F00"
              style={{ marginRight: isTablet ? 18 : 13 }}
            />
            <Text style={currentStyles.menuItemText}>{t('offers')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={currentStyles.menuItem}
            onPress={handleViewAllNewArrivals}
          >
            <Icon
              name="sparkles-outline"
              size={isTablet ? 24 : 18}
              color="#333"
              style={currentStyles.menuIcon}
            />
            <Text style={currentStyles.menuItemText}>{t('newArrivals')}</Text>
          </TouchableOpacity>
        </View>

        <View style={currentStyles.section}>
          <Text style={currentStyles.sectionTitle}>{t('account')}</Text>

          <TouchableOpacity
            style={currentStyles.menuItem}
            onPress={() => navigation.navigate('Account')}
          >
            <Maccount
              width={isTablet ? 26 : 20}
              height={isTablet ? 26 : 20}
              fill="#648F00"
              style={{ marginRight: isTablet ? 18 : 13 }}
            />
            <Text style={currentStyles.menuItemText}>{t('accountDetails')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={currentStyles.menuItem}
            onPress={() => navigation.navigate('Favourite')}
          >
            <Mfavourite
              width={isTablet ? 26 : 20}
              height={isTablet ? 26 : 20}
              fill="#648F00"
              style={{ marginRight: isTablet ? 18 : 13 }}
            />
            <Text style={currentStyles.menuItemText}>{t('favourites')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={currentStyles.menuItem}
            onPress={() => navigation.navigate('Recent')}
          >
            <Mrecent
              width={isTablet ? 26 : 20}
              height={isTablet ? 26 : 20}
              fill="#648F00"
              style={{ marginRight: isTablet ? 18 : 13 }}
            />
            <Text style={currentStyles.menuItemText}>{t('recentOrders')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={currentStyles.menuItem}
            onPress={() => navigation.navigate('Stock')}
          >
            <Mstocklist
              width={isTablet ? 26 : 20}
              height={isTablet ? 26 : 20}
              fill="#648F00"
              style={{ marginRight: isTablet ? 18 : 13 }}
            />
            <Text style={currentStyles.menuItemText}>{t('stockChecklist')}</Text>
          </TouchableOpacity>
        </View>

        <View style={currentStyles.section}>
          <Text style={currentStyles.sectionTitle}>{t('helpCentre')}</Text>

          <TouchableOpacity
            style={currentStyles.menuItem}
            onPress={() => navigation.navigate('Settings')}
          >
            <Msetting
              width={isTablet ? 26 : 20}
              height={isTablet ? 26 : 20}
              fill="#648F00"
              style={{ marginRight: isTablet ? 18 : 13 }}
            />
            <Text style={currentStyles.menuItemText}>{t('settings')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={currentStyles.menuItem}
            onPress={() => navigation.navigate('Support')}
          >
            <Mhelp
              width={isTablet ? 26 : 20}
              height={isTablet ? 26 : 20}
              fill="#648F00"
              style={{ marginRight: isTablet ? 18 : 13 }}
            />
            <Text style={currentStyles.menuItemText}>{t('helpSupport')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={currentStyles.menuItem}
            onPress={() => navigation.navigate('Logoutfinal')}
          >
            <Mlogout
              width={isTablet ? 130 : 100}
              height={isTablet ? 26 : 20}
              fill="#648F00"
              style={{ paddingRight: -1 }}
            />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

// ==========================================
// MOBILE STYLES
// ==========================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    backgroundColor: '#8BC34A',
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 15,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileImageContainer: {
    marginRight: 15,
  },
  logoContainer: {
    alignItems: 'center',
  },
  profileInfo: {
    flex: 1,
  },
  storeName: {
    fontSize: 16,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  storeEmail: {
    fontSize: 14,
    fontWeight: '400',
    fontFamily: font.regular,
    color: '#FFFFFF',
  },
  content: {
    marginTop: 10,
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  section: {
    paddingHorizontal: 25,
    marginTop: 15,
    marginLeft: 10,
    marginRight: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#000',
    lineHeight: 18,
    textTransform: 'uppercase',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    position: 'relative',
    width: '100%',
  },
  menuIcon: {
    marginRight: 15,
    color: '#000000',
    fontWeight: '500',
  },
  menuItemText: {
    fontSize: 16,
    fontFamily: font.medium,
    color: '#000000',
    fontWeight: '500',
    flex: 1,
  },
  redDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF4444',
    position: 'absolute',
    right: 10,
  },
  logoutSection: {
    paddingHorizontal: 25,
    paddingTop: 8,
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 90,
  },
  logoutItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  logoutText: {
    fontSize: 16,
    fontFamily: font.regular,
    color: '#FF4444',
    fontWeight: '400',
  },
});

// ==========================================
// TABLET STYLES (Portrait)
// ==========================================
const tabletStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    backgroundColor: '#8BC34A',
    paddingHorizontal: 40,
    paddingTop: 25,
    paddingBottom: 35,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: 800,
    alignSelf: 'center',
    width: '100%',
  },
  profileImageContainer: {
    marginRight: 25,
  },
  logoContainer: {
    alignItems: 'center',
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'white',
  },
  profileInfo: {
    flex: 1,
  },
  storeName: {
    fontSize: 26,
    fontFamily: font.bold,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 5,
  },
  storeEmail: {
    fontSize: 18,
    fontFamily: font.regular,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  content: {
    marginTop: 20,
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    paddingBottom: 100,
    alignItems: 'center',
  },
  section: {
    paddingHorizontal: 40,
    marginTop: 25,
    marginLeft: 0,
    marginRight: 0,
    width: '100%',
    maxWidth: 800,
  },
  sectionTitle: {
    color: '#648F00',
    fontFamily: font.bold,
    fontWeight: '700',
    fontSize: 25,
    lineHeight: 30,
    textTransform: 'uppercase',
    marginBottom: 3,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 21,
    position: 'relative',
    width: '100%',
    paddingHorizontal: 15,
    borderRadius: 10,
  },
  menuIcon: {
    marginRight: 20,
    color: '#000000',
    fontWeight: '500',
  },
  menuItemText: {
    fontSize: 23,
    fontFamily: font.medium,
    color: '#000000',
    fontWeight: '500',
    flex: 1,
  },
  logoutSection: {
    paddingHorizontal: 40,
    paddingTop: 15,
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 120,
    maxWidth: 800,
    width: '100%',
  },
  logoutItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
  },
  logoutText: {
    fontSize: 20,
    fontFamily: font.regular,
    color: '#FF4444',
    fontWeight: '400',
  },
});

// ==========================================
// LANDSCAPE STYLES (Tablet Landscape Only)
// ==========================================
const landscapeStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    backgroundColor: '#8BC34A',
    paddingHorizontal: 40,
    paddingTop: 20,
    paddingBottom: 25,
    borderBottomLeftRadius: 35,
    borderBottomRightRadius: 35,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: 1000,
    alignSelf: 'flex-start',
    width: '100%',
    paddingLeft: 20,
  },
  profileImageContainer: {
    marginRight: 25,
  },
  logoContainer: {
    alignItems: 'center',
  },
  profileImage: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'white',
  },
  profileInfo: {
    flex: 1,
  },
  storeName: {
    fontSize: 24,
    fontFamily: font.bold,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  storeEmail: {
    fontSize: 17,
    fontFamily: font.regular,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  content: {
    marginTop: 15,
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    paddingBottom: 80,
    alignItems: 'flex-start',
    paddingLeft: 20,
  },
  section: {
    paddingHorizontal: 40,
    marginTop: 20,
    marginLeft: 0,
    marginRight: 0,
    width: '100%',
    maxWidth: 1000,
  },
  sectionTitle: {
    color: '#648F00',
    fontFamily: font.bold,
    fontWeight: '700',
    fontSize: 22,
    lineHeight: 28,
    textTransform: 'uppercase',
    marginBottom: 3,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    position: 'relative',
    width: '100%',
    paddingHorizontal: 15,
    borderRadius: 10,
  },
  menuIcon: {
    marginRight: 20,
    color: '#000000',
    fontWeight: '500',
  },
  menuItemText: {
    fontSize: 21,
    fontFamily: font.medium,
    color: '#000000',
    fontWeight: '500',
    flex: 1,
  },
  logoutSection: {
    paddingHorizontal: 40,
    paddingTop: 12,
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 100,
    maxWidth: 1000,
    width: '100%',
  },
  logoutItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },
  logoutText: {
    fontSize: 19,
    fontFamily: font.regular,
    color: '#FF4444',
    fontWeight: '400',
  },
});

export default Menu;
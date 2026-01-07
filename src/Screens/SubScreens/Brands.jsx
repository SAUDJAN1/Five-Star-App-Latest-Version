import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  TextInput,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';  // ✅ Add this import
import { font } from '../../Assets/fonts';
import Brandarrow from '../../Assets/Images/Brandarrow.png';
import { IMAGES_URL } from '../../constant/constant';
import { GetNewArrivalProducts } from '../../api/GetNewArrival_Products';

const {width: deviceWidth, height: deviceHeight} = Dimensions.get('window');
const baseWidth = 375;
const baseHeight = 667;
const scaleWidth = deviceWidth / baseWidth;
const scaleHeight = deviceHeight / baseHeight;
const scale = Math.min(scaleWidth, scaleHeight);

const Brands = ({ route }) => {
  const navigation = useNavigation();  // ✅ Use the hook instead of props
  const [searchQuery, setSearchQuery] = useState('');
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));

  const { width: screenWidth, height: screenHeight } = dimensions;
  const isTablet = screenWidth >= 768;
  const isLandscape = screenWidth > screenHeight;

  const brandsFromAPI = route?.params?.brands || [];
  
  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  // ✅ FIXED: Handle brand press - same pattern as BrowseScreen
 const handleBrandPress = useCallback(async (brandName) => {
  try {
    console.log('🚀 Fetching products for brand:', brandName);
    const response = await GetNewArrivalProducts();
    
    const filteredProducts = response?.data?.filter(
      product => product.brandName === brandName
    ) || [];
    
    console.log(`✅ Found ${filteredProducts.length} products for ${brandName}`);
    
    // ✅ Navigate to parent navigator first, then to Browse
    navigation.navigate('BottomTabs', {
      screen: 'Browse',
      params: {
        newArrivals: filteredProducts.length > 0 ? filteredProducts : response?.data || [],
        filterBrand: brandName,
      }
    });
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}, [navigation]);

  const brandsData = useMemo(() => {
    if (brandsFromAPI.length > 0) {
      console.log('✅ Using API brands:', brandsFromAPI.length);
      return brandsFromAPI.map((brand, index) => {
        const brandName = brand.brandName || 'Unknown Brand';
        
        return {
          id: brand.brandID?.toString() || (index + 1).toString(),
          name: brandName,
          products: brand.productCount || 0,
          logo: brand.imageName && brand.imageName.trim() !== ''
            ? `${IMAGES_URL}${brand.imageName}`
            : `https://ui-avatars.com/api/?name=${encodeURIComponent(brandName)}&background=random&size=100`,
        };
      });
    }

    console.log('ℹ️ No API data, using fallback');
    return [];
  }, [brandsFromAPI]);

  const filteredBrands = useMemo(() => {
    if (!searchQuery.trim()) {
      return [...brandsData].sort((a, b) =>
        a.name.toLowerCase().localeCompare(b.name.toLowerCase()),
      );
    }

    const query = searchQuery.toLowerCase().trim();
    const matchedBrands = brandsData.filter(brand =>
      brand.name.toLowerCase().includes(query),
    );

    return matchedBrands.sort((a, b) => {
      const aName = a.name.toLowerCase();
      const bName = b.name.toLowerCase();
      const aStartsWith = aName.startsWith(query);
      const bStartsWith = bName.startsWith(query);
      if (aStartsWith && !bStartsWith) return -1;
      if (!aStartsWith && bStartsWith) return 1;
      return aName.localeCompare(bName);
    });
  }, [searchQuery, brandsData]);

  let currentStyles = styles;
  if (isTablet && !isLandscape) {
    currentStyles = tabletStyles;
  } else if (isTablet && isLandscape) {
    currentStyles = tabletLandscapeStyles;
  }

  const renderBrandItem = useCallback(({ item }) => (
    <TouchableOpacity 
      style={currentStyles.brandItem}
      onPress={() => handleBrandPress(item.name)}
      activeOpacity={0.7}
    >
      <View style={currentStyles.brandContent}>
        <Image source={{ uri: item.logo }} style={currentStyles.brandLogo} />
        <View style={currentStyles.brandInfo}>
          <Text style={currentStyles.brandName}>{item.name}</Text>
          <Text style={currentStyles.productCount}>
            {item.products} Products
          </Text>
        </View>
      </View>
      <Image
        source={Brandarrow}
        style={isTablet ? { width: 15, height: 23 } : { width: 7, height: 13 }}
      />
    </TouchableOpacity>
  ), [currentStyles, isTablet, handleBrandPress]);

  return (
    <View style={currentStyles.container}>
      <View style={currentStyles.searchContainer}>
        <TextInput
          style={currentStyles.searchInput}
          placeholder="Search Brand"
          placeholderTextColor="#717171"
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCorrect={false}
          autoCapitalize="none"
        />
        {searchQuery ? (
          <TouchableOpacity
            onPress={() => setSearchQuery('')}
            style={currentStyles.clearButton}
          >
            <Ionicons name="close" size={isTablet ? 22 : 16} color="#999" />
          </TouchableOpacity>
        ) : (
          <Ionicons
            name="search"
            size={isTablet ? 26 : 20}
            color="#7E7E7E"
            style={currentStyles.searchIcon}
          />
        )}
      </View>

      {searchQuery && (
        <Text style={currentStyles.resultsText}>
          {filteredBrands.length} brand{filteredBrands.length !== 1 ? 's' : ''}{' '}
          found
        </Text>
      )}

      {brandsData.length === 0 ? (
        <View style={currentStyles.noResultsContainer}>
          <Ionicons
            name="pricetags-outline"
            size={isTablet ? 72 : 48}
            color="#ccc"
          />
          <Text style={currentStyles.noResultsText}>No brands available</Text>
          <Text style={currentStyles.noResultsSubtext}>
            Please try again later
          </Text>
        </View>
      ) : (
        <FlatList
          key={isTablet && isLandscape ? 'landscape' : 'portrait'}
          data={filteredBrands}
          renderItem={renderBrandItem}
          keyExtractor={item => item.id.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={currentStyles.listContainer}
          extraData={searchQuery}
          numColumns={isTablet && isLandscape ? 2 : 1}
        />
      )}

      {searchQuery && filteredBrands.length === 0 && brandsData.length > 0 && (
        <View style={currentStyles.noResultsContainer}>
          <Ionicons
            name="search-outline"
            size={isTablet ? 72 : 48}
            color="#ccc"
          />
          <Text style={currentStyles.noResultsText}>No brands found</Text>
          <Text style={currentStyles.noResultsSubtext}>
            Try searching with different keywords
          </Text>
        </View>
      )}
    </View>
  );
};

// ==========================================
// MOBILE STYLES - FIXED fontWeight
// ==========================================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f8f8' },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingHorizontal: 6,
    marginVertical: 12,
    elevation: 2,
    marginHorizontal: 30,
    height: 30,
  },
  searchInput: {
    flex: 1,
    fontSize: 12,
    fontWeight: '400',  // ✅ FIXED
    fontFamily: font.regular,
    color: '#333',
    paddingVertical: 0,
    textAlignVertical: 'center',
  },
  searchIcon: { fontSize: 14, marginLeft: 10 },
  clearButton: { padding: 4, marginLeft: 6 },
  resultsText: {
    fontSize: 14,
    fontFamily: font.medium,
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
    fontWeight: '500',
  },
  listContainer: { paddingHorizontal: 16, paddingBottom: 20 },
  brandItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 5,
    paddingHorizontal: 16,
    marginBottom: 8,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  brandContent: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  brandLogo: {
    width: 40,
    height: 40,
    borderRadius: 8,
    marginRight: 16,
    backgroundColor: '#f0f0f0',
  },
  brandInfo: { flex: 1 },
  brandName: {
    fontSize: 14,
    fontFamily: font.medium,
    fontWeight: '500',
    color: 'black',
    marginBottom: 4,
  },
  productCount: { 
    fontSize: 12, 
    fontWeight: '400',  // ✅ FIXED
    fontFamily: font.regular,
    color: '#454545' 
  },
  noResultsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 60,
  },
  noResultsText: {
    fontSize: 18,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
    marginBottom: 8,
  },
  noResultsSubtext: { 
    fontSize: 14, 
    fontFamily: font.regular,
    color: '#999', 
    textAlign: 'center' 
  },
});

// ==========================================
// TABLET PORTRAIT STYLES
// ==========================================
const tabletStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f8f8' },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingHorizontal: 15,
    marginVertical: 30,
    elevation: 3,
    marginHorizontal: 60,
    height: 60,
    maxWidth: 600,
    alignSelf: 'center',
  },
  searchInput: {
    flex: 1,
    fontSize: 22,
    fontFamily: font.regular,
    color: '#333',
    paddingVertical: 0,
    textAlignVertical: 'center',
  },
  searchIcon: { fontSize: 29, marginLeft: 15 },
  clearButton: { padding: 8, marginLeft: 10 },
  resultsText: {
    fontSize: 18,
    fontFamily: font.medium,
    color: '#666',
    textAlign: 'center',
    marginBottom: 15,
    fontWeight: '500',
  },
  listContainer: {
    paddingHorizontal: 40,
    paddingBottom: 30,
    maxWidth: 800,
    alignSelf: 'center',
    width: '100%',
  },
  brandItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 18,
    paddingHorizontal: 25,
    marginBottom: 15,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  brandContent: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  brandLogo: {
    width: 100,
    height: 100,
    borderRadius: 12,
    marginRight: 25,
    backgroundColor: '#f0f0f0',
  },
  brandInfo: { flex: 1 },
  brandName: {
    fontSize: 28,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  productCount: { 
    fontSize: 22, 
    fontFamily: font.regular,
    color: '#666' 
  },
  noResultsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  noResultsText: {
    fontSize: 26,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#666',
    marginTop: 25,
    marginBottom: 12,
  },
  noResultsSubtext: { 
    fontSize: 18, 
    fontFamily: font.regular,
    color: '#999', 
    textAlign: 'center' 
  },
});

// ==========================================
// TABLET LANDSCAPE STYLES
// ==========================================
const tabletLandscapeStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f8f8' },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingHorizontal: 15,
    marginVertical: 20,
    elevation: 3,
    marginHorizontal: 100,
    height: 60,
    maxWidth: 900,
    alignSelf: 'center',
  },
  searchInput: {
    flex: 1,
    fontSize: 20,
    fontFamily: font.regular,
    color: '#333',
    paddingVertical: 0,
    textAlignVertical: 'center',
  },
  searchIcon: { fontSize: 26, marginLeft: 15 },
  clearButton: { padding: 8, marginLeft: 10 },
  resultsText: {
    fontSize: 18,
    fontFamily: font.medium,
    color: '#666',
    textAlign: 'center',
    marginBottom: 15,
    fontWeight: '500',
  },
  listContainer: {
    paddingHorizontal: 30,
    paddingBottom: 40,
    maxWidth: 1000,
    alignSelf: 'center',
    width: '100%',
  },
  brandItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 20,
    paddingHorizontal: 20,
    margin: 8,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  brandContent: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  brandLogo: {
    width: 80,
    height: 80,
    borderRadius: 12,
    marginRight: 20,
    backgroundColor: '#f0f0f0',
  },
  brandInfo: { flex: 1 },
  brandName: {
    fontSize: 22,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  productCount: { 
    fontSize: 18, 
    fontFamily: font.regular,
    color: '#666' 
  },
  noResultsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 80,
  },
  noResultsText: {
    fontSize: 24,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#666',
    marginTop: 20,
    marginBottom: 10,
  },
  noResultsSubtext: { 
    fontSize: 16, 
    fontFamily: font.regular,
    color: '#999', 
    textAlign: 'center' 
  },
});

export default Brands;
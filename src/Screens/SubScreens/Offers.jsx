

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  StatusBar,
  FlatList,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { useCart } from '../../Context/CartContext';
import { font } from '../../Assets/fonts';  // ✅ Added font import

import FilterLogo from '../../Assets/Images/FilterLogo.svg';
import RowLogo from '../../Assets/Images/RowLogo.svg';
import Rowbold from '../../Assets/Images/rowbold.svg';
import Bgrid from '../../Assets/Images/bgrid.svg';
import RectLogo from '../../Assets/Images/RectLogo.svg';
import PlusIcon from '../../Assets/Images/PlusIcon.svg';
import productImage from '../../Assets/Images/product.png';
import Delete from '../../Assets/Images/Delete.svg';
import Minusicon from '../../Assets/Images/minusicon.svg';
import arrow from '../../Assets/Images/arrow.png';
const {width: deviceWidth, height: deviceHeight} = Dimensions.get('window');
const baseWidth = 375; // Base width for standard scaling (iPhone 6/7/8)
const baseHeight = 667; // Base height for standard scaling (iPhone 6/7/8)
const scaleWidth = deviceWidth / baseWidth;
const scaleHeight = deviceHeight / baseHeight;
const scale = Math.min(scaleWidth, scaleHeight); // Use the smaller scale for better proportionality
const Offers = () => {
  const [viewMode, setViewMode] = useState('grid');
  const [showFilter, setShowFilter] = useState(false);
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const navigation = useNavigation();

  const {
    addToCart,
    incrementItem,
    decrementItem,
    removeItem,
    getItemQuantity,
  } = useCart();

  const { width: screenWidth, height: screenHeight } = dimensions;
  const isTablet = screenWidth >= 768;
  const isLandscape = screenWidth > screenHeight;

  // Determine number of columns for grid view
  const getGridColumns = () => {
    if (viewMode !== 'grid') return 1;
    if (isTablet && isLandscape) return 3; // 3 columns in landscape
    if (isTablet) return 2; // 2 columns in portrait
    return 2; // 2 columns for mobile
  };

  const numColumns = getGridColumns();

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  const categories = [
    {
      id: '1',
      name: 'Appetizers & Sides',
      icon: '🍽️',
      productCount: 40,
      color: '#FF6B35',
    },
    {
      id: '2',
      name: 'Beverages',
      icon: '🥤',
      productCount: 30,
      color: '#FFA500',
    },
    {
      id: '3',
      name: 'Dairy & Eggs',
      icon: '🥛',
      productCount: 25,
      color: '#4CAF50',
    },
    {
      id: '4',
      name: 'Desserts',
      icon: '🍰',
      productCount: 35,
      color: '#E91E63',
    },
  ];

  const brands = [
    {
      id: '1',
      name: 'Heinrich',
      logo: 'H',
      productCount: 20,
      color: '#E31837',
    },
    { id: '2', name: 'Haorra', logo: 'H', productCount: 15, color: '#1B365D' },
    { id: '3', name: 'Brand', logo: '—', productCount: 25, color: '#4A90E2' },
    {
      id: '4',
      name: 'NewBrand',
      logo: 'N',
      productCount: 18,
      color: '#9C27B0',
    },
  ];

  const products = [
    {
      id: '1',
      name: 'Tandoori Masala',
      category: 'Spice Bazaar',
      region: 'East End',
      packSize: '48 x 4.5"',
      originalPrice: '£10.99',
      currentPrice: '£9.49',
      price: '£9.49',
      image: productImage,
      offerEnds: '12h',
    },
    {
      id: '2',
      name: 'Garam Masala',
      category: 'Spice Bazaar',
      region: 'East End',
      packSize: '24 x 4.5"',
      originalPrice: '£11.49',
      currentPrice: '£9.99',
      price: '£9.99',
      image: productImage,
      offerEnds: '10h',
    },
    {
      id: '3',
      name: 'Curry Powder',
      category: 'Spice Bazaar',
      region: 'North Mills',
      packSize: '36 x 3.5"',
      originalPrice: '£12.99',
      currentPrice: '£10.99',
      price: '£10.99',
      image: productImage,
      offerEnds: '8h',
    },
    {
      id: '4',
      name: 'Turmeric Powder',
      category: 'Spice Bazaar',
      region: 'East End',
      packSize: '48 x 4.5"',
      originalPrice: '£9.99',
      currentPrice: '£8.49',
      price: '£8.49',
      image: productImage,
      offerEnds: '14h',
    },
    {
      id: '5',
      name: 'Chili Powder',
      category: 'Spice Bazaar',
      region: 'South Valley',
      packSize: '40 x 5"',
      originalPrice: '£13.49',
      currentPrice: '£11.99',
      price: '£11.99',
      image: productImage,
      offerEnds: '6h',
    },
    {
      id: '6',
      name: 'Cumin Seeds',
      category: 'Spice Bazaar',
      region: 'North Mills',
      packSize: '50 x 5"',
      originalPrice: '£8.99',
      currentPrice: '£7.49',
      price: '£7.49',
      image: productImage,
      offerEnds: '9h',
    },
  ];

  const handleFilterToggle = () => {
    setShowFilter(!showFilter);
  };

  const handleAddToCart = product => {
    addToCart(product);
  };

  const handleIncrement = productId => {
    incrementItem(productId);
  };

  const handleDecrement = productId => {
    decrementItem(productId);
  };

  const handleRemove = productId => {
    decrementItem(productId);
  };

  const currentStyles = isTablet ? tabletStyles : styles;

  const renderCategoryItem = ({ item }) => (
    <TouchableOpacity style={currentStyles.horizontalCategoryItem}>
      <View
        style={[currentStyles.categoryIcon, { backgroundColor: item.color }]}
      >
        <Text style={currentStyles.categoryEmoji}>{item.icon}</Text>
      </View>
      <View style={currentStyles.categoryTextContainer}>
        <Text style={currentStyles.horizontalCategoryName}>{item.name}</Text>
        <Text style={currentStyles.horizontalCategoryCount}>
          {item.productCount} Products
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderBrandItem = ({ item }) => (
    <TouchableOpacity style={currentStyles.horizontalBrandItem}>
      <View style={[currentStyles.brandLogo, { backgroundColor: item.color }]}>
        <Text style={currentStyles.brandLogoText}>{item.logo}</Text>
      </View>
      <View style={currentStyles.brandTextContainer}>
        <Text style={currentStyles.horizontalBrandName}>{item.name}</Text>
        <Text style={currentStyles.horizontalBrandCount}>
          {item.productCount} Products
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderCounterButton = (product, isGrid = true) => {
    const quantity = getItemQuantity(product.id);
    const buttonStyle = isGrid
      ? currentStyles.addButtonGrid
      : currentStyles.addButtonList;

    if (quantity === 0) {
      return (
        <TouchableOpacity
          style={buttonStyle}
          onPress={() => handleAddToCart(product)}
        >
          <PlusIcon width={isTablet ? 25 :15} height={isTablet ? 25 :15} />
        </TouchableOpacity>
      );
    } else if (quantity === 1) {
      return (
        <View
          style={[
            currentStyles.quantityContainer,
            isGrid
              ? currentStyles.quantityContainerGrid
              : currentStyles.quantityContainerList,
          ]}
        >
          <TouchableOpacity
            style={currentStyles.deleteButton}
            onPress={() => handleRemove(product.id)}
          >
            <Delete width={isTablet ? 30 : 20} height={isTablet ? 30 : 20} />
          </TouchableOpacity>
          <Text style={currentStyles.quantityText}>{quantity}</Text>
          <TouchableOpacity
            style={currentStyles.incrementButton}
            onPress={() => handleIncrement(product.id)}
          >
            <PlusIcon width={isTablet ? 25 :15} height={isTablet ? 25 : 15} />
          </TouchableOpacity>
        </View>
      );
    } else {
      return (
        <View
          style={[
            currentStyles.quantityContainer,
            isGrid
              ? currentStyles.quantityContainerGrid
              : currentStyles.quantityContainerList,
          ]}
        >
          <TouchableOpacity
            style={currentStyles.decrementButton}
            onPress={() => handleDecrement(product.id)}
          >
            <Minusicon width={isTablet ? 25 : 15} height={isTablet ? 25 : 15} />
          </TouchableOpacity>
          <Text style={currentStyles.quantityText}>{quantity}</Text>
          <TouchableOpacity
            style={currentStyles.incrementButton}
            onPress={() => handleIncrement(product.id)}
          >
            <PlusIcon width={isTablet ? 25 :15} height={isTablet ? 25 : 15} />
          </TouchableOpacity>
        </View>
      );
    }
  };

  const renderGridItem = ({ item }) => {
    // Calculate dynamic card width based on orientation
    const cardWidth = isTablet && isLandscape 
      ? (screenWidth - 80) / 3 
      : isTablet 
        ? (screenWidth - 30) / 2 
        : (screenWidth - 1) / 2
        ;
    return (
      <View style={[currentStyles.productCard, { width: cardWidth - 20 }]}>
        <View style={currentStyles.offerBanner}>
          <Text style={currentStyles.offerText}>
            Offer Ends in {item.offerEnds}
          </Text>
        </View>
        <TouchableOpacity
          style={currentStyles.imageContainer}
          onPress={() => navigation.navigate('SingleProduct', { product: item })}>
          <Image
            source={item.image}
            style={currentStyles.productImage}
            resizeMode="contain"/>
        </TouchableOpacity>
        <View style={currentStyles.productDetails}>
          <Text style={currentStyles.productName}>{item.name}</Text>
          <View style={currentStyles.categoryContainer}>
            <View style={currentStyles.categoryBadge}>
              <Text style={currentStyles.categoryText}>{item.category}</Text>
            </View>
            <View style={currentStyles.regionBadge}>
              <Text style={currentStyles.regionText}>{item.region}</Text>
            </View>
          </View>
          {/* <Text style={currentStyles.packSize}>Pack Size: {item.packSize}</Text> */}
          
          <Text style={currentStyles.packSize}>
            Pack Size:{' '}
            <Text style={{ fontWeight: '700' }}>{item.packSize}</Text>
          </Text>
          <View style={currentStyles.priceContainer}>

            {/* <Text style={currentStyles.originalPrice}>
              Was: {item.originalPrice}
            </Text> */}
              <Text style={currentStyles.wasText}>
              Was:{' '}
              <Text style={currentStyles.originalPrice}>
                {item.originalPrice}
              </Text>
            </Text>

            <View style={currentStyles.currentPriceRow}>
              <Text style={currentStyles.nowText}>Now: </Text>
              <Text style={currentStyles.currentPrice}>{item.currentPrice}</Text>
            </View>
          </View>
          {renderCounterButton(item, true)}
        </View>
      </View>
    );
  };

  const renderListItem = ({ item }) => (
    <View style={currentStyles.listCard}>
      <View style={currentStyles.offerBannerList}>
        <Text style={currentStyles.offerText}>
          Offer Ends in {item.offerEnds}
        </Text>
      </View>
      <TouchableOpacity
        onPress={() => navigation.navigate('SingleProduct', { product: item })}
      >
        <Image
          source={item.image}
          style={currentStyles.listImage}
          resizeMode="contain"
        />
      </TouchableOpacity>
      <View style={currentStyles.listInfo}>
        <Text style={currentStyles.productName}>{item.name}</Text>
        <View style={currentStyles.categoryContainer}>
          <View style={currentStyles.categoryBadge}>
            <Text style={currentStyles.categoryText}>{item.category}</Text>
          </View>
          <View style={currentStyles.regionBadge}>
            <Text style={currentStyles.regionText}>{item.region}</Text>
          </View>
        </View>
        {/* <Text style={currentStyles.packSize}>Pack Size: {item.packSize}</Text> */}
        <Text style={currentStyles.packSize}>
            Pack Size:{' '}
            <Text style={{ fontWeight: '700' }}>{item.packSize}</Text>
          </Text>
        <View style={currentStyles.priceContainer}>
          {/* <Text style={currentStyles.originalPrice}>
            Was: {item.originalPrice}
          </Text> */}
             <Text style={currentStyles.wasText}>
              Was:{' '}
              <Text style={currentStyles.originalPrice}>
                {item.originalPrice}
              </Text>
            </Text>
          <View style={currentStyles.currentPriceRow}>
            <Text style={currentStyles.nowText}>Now: </Text>
            <Text style={currentStyles.currentPrice}>{item.currentPrice}</Text>
          </View>
        </View>
      </View>
      {renderCounterButton(item, false)}
    </View>
  );

  return (
    <View style={currentStyles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f5f5f5" />

      <View style={currentStyles.viewToggleRow}>
        <TouchableOpacity
          style={[currentStyles.viewButton, currentStyles.filterButton]}
          onPress={handleFilterToggle}
        >
          {showFilter ? (
            <>
              <Text style={currentStyles.closeIcon}>✕</Text>
              <Text style={currentStyles.filterText}>Close</Text>
            </>
          ) : (
            <>
              <FilterLogo
                width={isTablet ? 25 : 20}
                height={isTablet ? 25 : 20}
              />
              <Text style={currentStyles.filterText}>Filter</Text>
            </>
          )}
        </TouchableOpacity>

        <View style={currentStyles.toggleGroup}>
          <TouchableOpacity
            style={currentStyles.viewButton}
            onPress={() => setViewMode('list')}
          >
            {viewMode === 'list' ? (
              <Rowbold width={isTablet ? 30 : 22} height={isTablet ? 30 : 22} />
            ) : (
              <RowLogo width={isTablet ? 30 : 22} height={isTablet ? 30 : 22} />
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={currentStyles.viewButton}
            onPress={() => setViewMode('grid')}
          >
            {viewMode === 'grid' ? (
              <RectLogo
                width={isTablet ? 25 : 17}
                height={isTablet ? 25 : 17}
              />
            ) : (
              <Bgrid width={isTablet ? 30 : 22} height={isTablet ? 30 : 22} />
            )}
          </TouchableOpacity>
        </View>
      </View>

      {showFilter && (
        <View style={currentStyles.filterContent}>
          <View style={currentStyles.filterSection}>
            <View style={currentStyles.filterSectionHeader}>
              <Text style={currentStyles.filterSectionTitle}>
                Product Categories
              </Text>
              <TouchableOpacity
                style={currentStyles.viewAllContainer}
                onPress={() => navigation.navigate('Categories')}
                activeOpacity={0.7}
              >
                <Text style={currentStyles.viewAllText}>View All</Text>
                <Image source={arrow} style={currentStyles.arrowImage} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={categories}
              renderItem={renderCategoryItem}
              keyExtractor={item => item.id}
              horizontal={true}
              showsHorizontalScrollIndicator={false}
              ItemSeparatorComponent={() => <View style={{ width: 12 }} />}
              contentContainerStyle={currentStyles.horizontalListContainer}
            />
          </View>

          <View style={currentStyles.filterSection}>
            <View style={currentStyles.filterSectionHeader}>
              <Text style={currentStyles.filterSectionTitle}>
                Popular Brands
              </Text>
              <TouchableOpacity
                style={currentStyles.viewAllContainer}
                onPress={() => navigation.navigate('Brands')}
                activeOpacity={0.7}
              >
                <Text style={currentStyles.viewAllText}>View All</Text>
                <Image source={arrow} style={currentStyles.arrowImage} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={brands}
              renderItem={renderBrandItem}
              keyExtractor={item => item.id}
              horizontal={true}
              showsHorizontalScrollIndicator={false}
              ItemSeparatorComponent={() => <View style={{ width: 12 }} />}
              contentContainerStyle={currentStyles.horizontalListContainer}
            />
          </View>
        </View>
      )}

      <FlatList
        data={products}
        renderItem={viewMode === 'grid' ? renderGridItem : renderListItem}
        keyExtractor={item => item.id.toString()}
        numColumns={numColumns}
        key={`${viewMode}-${numColumns}`}
        contentContainerStyle={currentStyles.scrollContent}
        columnWrapperStyle={
          viewMode === 'grid' ? { justifyContent: 'space-between' } : null
        }
      />
    </View>
  );
};

// ==========================================
// MOBILE STYLES
// ==========================================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  scrollContent: { padding: 8, paddingBottom: 100 },
  viewToggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginTop: -5,
    backgroundColor: '#f5f5f5',
  },
  viewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 40,
    paddingHorizontal: 3,
    borderRadius: 8,
    marginLeft: 8,
  },
  filterButton: {
    marginLeft: 12,
    borderRadius: 5,
    borderColor: 'black',
    borderWidth: 1,
    height: 24,
    width: 70,
  },
  filterText: {
    marginLeft: 6,
    fontSize: 12,
    fontFamily: font.regular,  // ✅ Added
    color: 'black',
    fontWeight: '400',
  },
  closeIcon: { 
    fontSize: 14, 
    fontFamily: font.medium,  // ✅ Added
    color: '#666', 
    fontWeight: '500', 
    marginRight: 6 
  },
  toggleGroup: { flexDirection: 'row', alignItems: 'center', marginRight: 5 },
  filterContent: {
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  filterSection: { marginBottom: 20 },
  filterSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  filterSectionTitle: { 
    fontSize: 16, 
    fontFamily: font.semibold,  // ✅ Added
    fontWeight: '600', 
    color: 'black' 
  },
  viewAllContainer: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  viewAllText: { 
    fontSize: 12, 
    fontFamily: font.medium,  // ✅ Added
    color: '#7E7E7E', 
    fontWeight: '500' 
  },
  arrowImage: { width: 10, height: 10 },
  horizontalListContainer: { paddingHorizontal: 5 },
  horizontalCategoryItem: {
    backgroundColor: '#fff',
    borderRadius: 30,
    padding: 6,
    width: 175,
    flexDirection: 'row',
    height: 'auto',
    alignItems: 'center',
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  categoryEmoji: { fontSize: 18 },
  categoryTextContainer: { flex: 1 },
  horizontalCategoryName: {
    fontSize: 12,
    fontFamily: font.medium,  // ✅ Added
    fontWeight: '500',
    color: '#333',
    marginBottom: 3,
  },
  horizontalCategoryCount: { 
    fontSize: 10, 
    fontWeight:400,
    fontFamily: font.regular,  // ✅ Added
    color: '#454545' 
  },
  horizontalBrandItem: {
    backgroundColor: '#fff',
    borderRadius: 30,
    padding: 6,
    width: 175,
    flexDirection: 'row',
    height: 'auto',
    alignItems: 'center',
  },
  brandLogo: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  brandLogoText: { 
    color: '#fff', 
    fontSize: 14, 
    fontFamily: font.bold,  // ✅ Added
    fontWeight: '700' 
  },
  brandTextContainer: { flex: 1 },
  horizontalBrandName: {
    fontSize: 12,
    fontFamily: font.medium,  // ✅ Added
    fontWeight: '500',
    color: '#333',
    marginBottom: 3,
  },
  horizontalBrandCount: { 
    fontSize: 10, 
    fontWeight:400,
    fontFamily: font.regular,  // ✅ Added
    color: '#454545' 
  },
  productCard: {
    width: (Dimensions.get('window').width - 24) / 2,
    backgroundColor: '#fff',
    borderRadius: 8,
    marginLeft:6,
    marginRight:6,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowRadius: 2,
    position: 'relative',
  },
  offerBanner: {
    position: 'absolute',
    top: 3,
    right: 2,
    backgroundColor: 'yellow',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 15,
    zIndex: 1,
  },
  offerBannerList: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: 'yellow',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 15,
    zIndex: 1,
  },
  offerText: { 
    color: 'red', 
    fontSize: 10, 
    fontFamily: font.medium,  // ✅ Added
    fontWeight: '500' 
  },
  imageContainer: {
    height: 140,
    width: 164,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 16,
  },
  productImage: { marginTop: 15, width: 180, height: 200 },
  productDetails: { padding: 12 },
  productName: {
    fontSize: 16,
    fontFamily: font.medium,  // ✅ Added
    fontWeight: '500',
    color: 'black',
    marginBottom: 6,
  },
  categoryContainer: { flexDirection: 'row', marginBottom: 3 },
  categoryBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
    marginRight: 4,
    borderWidth: 1,
  },
  categoryText: { 
    fontSize: 10, 
    fontFamily: font.medium,  // ✅ Added
    color: 'black', 
    fontWeight: '500' 
  },
  regionBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
    borderWidth: 1,
  },
  regionText: { 
    fontSize: 10, 
    fontFamily: font.medium,  // ✅ Added
    color: 'black', 
    fontWeight: '500' 
  },
  packSize: {
    fontSize: 12,
    fontFamily: font.regular,  // ✅ Added
    color: 'black',
    marginBottom: 8,
    fontWeight: '400',
  },
  priceContainer: { marginBottom: -3 },
    wasText: {
    fontSize: 12,
    fontWeight:400,
    fontFamily: font.regular,  // ✅ Added
    color: 'black',
    marginBottom: 2,
  },
  originalPrice: {
    fontSize: 12,
    fontFamily: font.medium,  // ✅ Added
    color: 'black',
    fontWeight: '500',
    textDecorationLine: 'line-through',
    marginBottom: 2,
  },
  currentPriceRow: { flexDirection: 'row', alignItems: 'center' },
  nowText: { 
    fontSize: 12, 
    fontWeight:400,
    fontFamily: font.regular,  // ✅ Added
    color: 'black' 
  },
  currentPrice: { 
    fontSize: 20, 
    fontFamily: font.semibold,  // ✅ Added
    fontWeight: '600', 
    color: 'black' 
  },
  addButtonGrid: {
    position: 'absolute',
    right: 6,
    bottom: 6,
    width: 28,
    height: 28,
    backgroundColor: 'black',
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonList: {
    position: 'absolute',
    right: 6,
    bottom: 6,
    width: 28,
    height: 28,
    backgroundColor: 'black',
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D9D9D9',
    borderRadius: 5,
    paddingVertical: 1,
  },
  quantityContainerGrid: { position: 'absolute', right: 2, bottom: 6 },
  quantityContainerList: { position: 'absolute', right: 6, bottom: 6 },
  quantityText: {
    fontSize: 12,
    fontFamily: font.bold,  // ✅ Added
    fontWeight: 'bold',
    color: '#333',
    marginHorizontal: 3,
    minWidth: 15,
    textAlign: 'center',
  },
  incrementButton: {
    backgroundColor: 'black',
    width: 24,
    height: 24,
    borderRadius: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  decrementButton: {
    backgroundColor: 'black',
    width: 20,
    height: 24,
    borderRadius: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: '#D9D9D9',
    width: 20,
    height: 24,
    borderRadius: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 12,
    padding: 12,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    position: 'relative',
  },
  listImage: { width: 80, height: 80, borderRadius: 6, marginRight: 12 },
  listInfo: { flex: 1 },
});

// ==========================================
// TABLET STYLES
// ==========================================
const tabletStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  scrollContent: { padding: 20, paddingBottom: 120 },
  viewToggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 15,
    marginTop: -5,
    backgroundColor: '#f5f5f5',
  },
  viewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 50,
    paddingHorizontal: 8,
    borderRadius: 10,
    marginLeft: 12,
  },
  filterButton: {
    marginLeft: 15,
    borderRadius: 8,
    borderColor: 'black',
    borderWidth: 1,
    height: 40,
    width: 100,
  },
  filterText: {
    marginLeft: 10,
    fontSize: 23,
    fontFamily: font.regular,  // ✅ Added
    color: 'black',
    fontWeight: '400',
  },
  closeIcon: { 
    fontSize: 22, 
    fontFamily: font.medium,  // ✅ Added
    color: '#666', 
    fontWeight: '500', 
    marginRight: 8 
  },
  toggleGroup: { flexDirection: 'row', alignItems: 'center', marginRight: 10 },
  filterContent: {
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 40,
    paddingBottom: 15,
  },
  filterSection: { marginBottom: 25 },
  filterSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  filterSectionTitle: { 
    fontSize: 20, 
    fontFamily: font.semibold,  // ✅ Added
    fontWeight: '600', 
    color: '#333' 
  },
  viewAllContainer: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  viewAllText: { 
    fontSize: 16, 
    fontFamily: font.medium,  // ✅ Added
    color: '#666', 
    fontWeight: '500' 
  },
  arrowImage: { width: 14, height: 14 },
  horizontalListContainer: { paddingHorizontal: 8 },
  horizontalCategoryItem: {
    backgroundColor: '#fff',
    borderRadius: 35,
    padding: 10,
    width: 250,
    flexDirection: 'row',
    height: 'auto',
    alignItems: 'center',
  },
  categoryIcon: {
    width: 80,
    height: 80,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  categoryEmoji: { fontSize: 40 },
  categoryTextContainer: { flex: 1 },
  horizontalCategoryName: {
    fontSize: 22,
    fontFamily: font.semibold,  // ✅ Added
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  horizontalCategoryCount: { 
    fontSize: 17, 
    fontFamily: font.regular,  // ✅ Added
    color: '#666' 
  },
  horizontalBrandItem: {
    backgroundColor: '#fff',
    borderRadius: 35,
    padding: 10,
    width: 220,
    flexDirection: 'row',
    height: 'auto',
    alignItems: 'center',
  },
  brandLogo: {
    width: 80,
    height: 80,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  brandLogoText: { 
    color: '#fff', 
    fontSize: 30, 
    fontFamily: font.bold,  // ✅ Added
    fontWeight: '700' 
  },
  brandTextContainer: { flex: 1 },
  horizontalBrandName: {
    fontSize: 25,
    fontFamily: font.semibold,  // ✅ Added
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  horizontalBrandCount: { 
    fontSize: 17, 
    fontFamily: font.regular,  // ✅ Added
    color: '#666' 
  },
  productCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    position: 'relative',
  },
  offerBanner: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#ff4444',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 18,
    zIndex: 1,
  },
  offerBannerList: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#FF2E09',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 18,
    zIndex: 1,
  },
  offerText: { 
    color: '#fff', 
    fontSize: 13, 
    fontFamily: font.medium,  // ✅ Added
    fontWeight: '500' 
  },
  imageContainer: {
    height: 200,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 20,
  },
  productImage: { marginTop: 20, width: 220, height: 240 },
  productDetails: { padding: 18 },
  productName: {
    fontSize: 25,
    fontFamily: font.semibold,  // ✅ Added
    fontWeight: '600',
    color: 'black',
    marginBottom: 8,
  },
  categoryContainer: { flexDirection: 'row', marginBottom: 6 },
  categoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 6,
    borderWidth: 1,
  },
  categoryText: { 
    fontSize: 17, 
    fontFamily: font.medium,  // ✅ Added
    color: 'black', 
    fontWeight: '500' 
  },
  regionBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
  },
  regionText: { 
    fontSize: 17, 
    fontFamily: font.medium,  // ✅ Added
    color: 'black', 
    fontWeight: '500' 
  },
  packSize: {
    fontSize: 18,
    fontFamily: font.medium,  // ✅ Added
    color: 'black',
    marginBottom: 10,
    fontWeight: '500',
  },
  priceContainer: { marginBottom: 0 },
  originalPrice: {
    fontSize: 18,
    fontFamily: font.medium,  // ✅ Added
    color: 'black',
    fontWeight: '500',
    textDecorationLine: 'line-through',
    marginBottom: 4,
  },
  currentPriceRow: { flexDirection: 'row', alignItems: 'center' },
  nowText: { 
    fontSize: 20, 
    fontFamily: font.regular,  // ✅ Added
    color: 'black' 
  },
  currentPrice: { 
    fontSize: 24, 
    fontFamily: font.bold,  // ✅ Added
    fontWeight: 'bold', 
    color: 'black' 
  },
  addButtonGrid: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    width: 50,
    height: 50,
    backgroundColor: 'black',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonList: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    width: 50,
    height: 50,
    backgroundColor: 'black',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D9D9D9',
    borderRadius: 8,
    paddingVertical: 6,
  },
  quantityContainerGrid: { position: 'absolute', right: 8, bottom: 10 },
  quantityContainerList: { position: 'absolute', right: 10, bottom: 10 },
  quantityText: {
    fontSize: 25,
    fontFamily: font.bold,  // ✅ Added
    fontWeight: 'bold',
    color: '#333',
    marginHorizontal: 10,
    minWidth: 20,
    textAlign: 'center',
  },
  incrementButton: {
    backgroundColor: 'black',
    width: 38,
    height: 38,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  decrementButton: {
    backgroundColor: 'black',
    width: 38,
    height: 38,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: '#D9D9D9',
    width: 38,
    height: 38,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 20,
    padding: 18,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    position: 'relative',
  },
  listImage: { width: 120, height: 120, borderRadius: 10, marginRight: 20 },
  listInfo: { flex: 1 },
});

export default Offers;
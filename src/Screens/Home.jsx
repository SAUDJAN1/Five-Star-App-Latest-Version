import React, {
  useMemo,
  useCallback,
  useState,
  useEffect,
  useRef,
} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Image,
  FlatList,
  ScrollView,
  Platform,
  Dimensions,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { useCart } from '../Context/CartContext';
import { font } from '../Assets/fonts';
// import UnitedFoodLogo from '../Assets/Images/unitedFoodLogo1.svg';
import Fivestarheaderlogo from '../Assets/Images/Fivestarheaderlogo.svg';
import image1 from '../Assets/Images/image1.png';
import browse1 from '../Assets/Images/browse1.png';
import Offer from '../Assets/Images/Offer.png';
import RecentOffer from '../Assets/Images/RecentOffer.png';
import Stock from '../Assets/Images/Stock.png';
import arrow from '../Assets/Images/arrow.png';
import notificationIcon from '../Assets/Images/notificationIcon.png';
import Bag from '../Assets/Images/Bag.png';
import bottle from '../Assets/Images/bottle.png';
import PlusIcon from '../Assets/Images/PlusIcon.svg';
import Delete from '../Assets/Images/Delete.svg';
import Minusicon from '../Assets/Images/minusicon.svg';
import Searchicon from '../Assets/Images/searchicon.svg';
// Utility function to calculate font size based on device width
const {width: deviceWidth, height: deviceHeight} = Dimensions.get('window');
const baseWidth = 375; // Base width for standard scaling (iPhone 6/7/8)
const baseHeight = 667; // Base height for standard scaling (iPhone 6/7/8)
const scaleWidth = deviceWidth / baseWidth;
const scaleHeight = deviceHeight / baseHeight;
const scale = Math.min(scaleWidth, scaleHeight); // Use the smaller scale for better proportionality
import {GetAllCategories} from '../api/Product-categories.js'
import {GetNewArrivalProducts } from '../api/GetNewArrival_Products.js'

import { IMAGES_URL } from '../constant/constant';
const Home = ({ navigation }) => {
  const [fetchedCategories, setFetchedCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const handleViewAll = async () => {
    try {
      console.log('🚀 Fetching categories...');
      const response = await GetAllCategories();
      console.log('✅ Categories fetched:', response?.data);
  
      // Navigate to Categories screen with data
      navigation.navigate('Categories', { 
        categories: response?.data || [] 
      });
    } catch (error) {
      console.error('❌ Error fetching categories:', error);
      Alert.alert('Error', 'Failed to fetch categories. Please try again later.');
    }
  };


///////////////////
const handleViewAllNewArrivals = async () => {
  try {
    console.log('🚀 Fetching new arrival products...');
    const response = await GetNewArrivalProducts();
    console.log('✅ New Arrival Products fetched:', response?.data);

    // Navigate to Browse screen (or any screen you want)
    navigation.navigate('Browse', {
      newArrivals: response?.data || [],
    });
  } catch (error) {
    console.error('❌ Error fetching new arrivals:', error);
    Alert.alert('Error', 'Failed to fetch new arrival products. Please try again later.');
  }
};
///////////////////////////////////
// ✅ Handle category press - navigate to Browse with filter
const handleCategoryPress = async (categoryName) => {
  try {
    console.log('🚀 Fetching products for category:', categoryName);
    const response = await GetNewArrivalProducts();
    
    navigation.navigate('Browse', {
      newArrivals: response?.data || [],
      filterCategory: categoryName,
    });
  } catch (error) {
    console.error('❌ Error:', error);
  }
};


  const {
    addToCart,
    incrementItem,
    decrementItem,
    removeItem,
    getItemQuantity,
  } = useCart();

  // Orientation and dimensions state
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const [currentSlide, setCurrentSlide] = useState(0);
  const sliderRef = useRef(null);

  const { width: screenWidth, height: screenHeight } = dimensions;
  const isLandscape = screenWidth > screenHeight;

  // Detect if device is tablet (width >= 768)
  const isTablet = screenWidth >= 768;

  // Listen for orientation changes
  useEffect(() => {
    fetchCategories();
  }, []);
  
  const fetchCategories = async () => {
    try {
      setLoadingCategories(true);
      const response = await GetAllCategories();
      
      if (response?.data && Array.isArray(response.data)) {
        setFetchedCategories(response.data);
      }
    } catch (error) {
      console.error('❌ Error fetching categories:', error);
      Alert.alert('Error', 'Failed to load categories. Please try again.');
    } finally {
      setLoadingCategories(false);
    }
  };

  // Banner images array
  const bannerImages = useMemo(
    () => [
      { id: '1', image: image1 },
      { id: '2', image: image1 },
      { id: '3', image: image1 },
      { id: '4', image: image1 },
    ],
    [],
  );

  // Auto-slide effect
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide(prevSlide => {
        const nextSlide = (prevSlide + 1) % bannerImages.length;
        sliderRef.current?.scrollToIndex({
          index: nextSlide,
          animated: true,
        });
        return nextSlide;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [bannerImages.length]);

  // Handle manual slide change
  const onSlideChange = useCallback(
    event => {
      const contentWidth = isTablet ? screenWidth - 64 : screenWidth - 32;
      const slideIndex = Math.round(
        event.nativeEvent.contentOffset.x / contentWidth,
      );
      setCurrentSlide(slideIndex);
    },
    [screenWidth, isTablet],
  );

  // Render banner item
  const renderBannerItem = useCallback(
    ({ item }) => (
      <View
        style={[
          isTablet ? tabletStyles.bannerSlide : styles.bannerSlide,
          { width: isTablet ? screenWidth - 64 : screenWidth - 32 },
        ]}
      >
        <Image
          source={item.image}
          style={isTablet ? tabletStyles.bannerImage : styles.bannerImage}
          resizeMode="contain"
        />
      </View>
    ),
    [screenWidth, isTablet],
  );

  // Memoize static data to prevent unnecessary re-renders

// ✅ State for API products
const [newArrivalProducts, setNewArrivalProducts] = useState([]);
const [loadingNewArrivals, setLoadingNewArrivals] = useState(false);

// ✅ Fetch products when component loads
useEffect(() => {
  fetchNewArrivalProducts();
}, []);

// ✅ Get 10 products from API
const fetchNewArrivalProducts = async () => {
  try {
    setLoadingNewArrivals(true);
    console.log('🚀 Fetching new arrival products...');
    const response = await GetNewArrivalProducts();
    
    if (response?.data && Array.isArray(response.data)) {
      // ✅ Get first 10 products and transform them
      const transformedProducts = response.data.slice(0, 10).map((product, index) => ({
        id: product.productID?.toString() || index.toString(),
        name: product.productName || ' not found',
        description: product.productDescription || ' not found',
        brand: product.brandName || ' not found',
        category: product.categoryName || 'not found',
        packSize: product.unit || 'not found',
        price: product.price ? `£${product.price.toFixed(2)}` : 'not found',
    image: product.imageName
  ? { uri: `${IMAGES_URL}${product.imageName}` }
  : bottle,  // ✅ FIXED: Use the imported 'bottle' image
      }));
      
      setNewArrivalProducts(transformedProducts);
      console.log('✅ Transformed products:', transformedProducts.length);
    }
  } catch (error) {
    console.error('❌ Error:', error);
    setNewArrivalProducts([]);
  } finally {
    setLoadingNewArrivals(false);
  }
};

  const categories = useMemo(
    () => [
      { id: '1', title: 'BROWSE & CATEGORIES', img: browse1, screen: 'Browse' },
      { id: '2', title: 'OFFER & PROMOTION', img: Offer, screen: 'Offers' },
      { id: '3', title: 'STOCK CHECKLIST', img: Stock, screen: 'Stock' },
      { id: '4', title: 'RECENT\nORDERS', img: RecentOffer, screen: 'Recent' },
    ],
    [],
  );



  const productCategories = useMemo(() => {
    if (!fetchedCategories || fetchedCategories.length === 0) {
      return [];
    }
  
    // Get first 4 categories from API
    return fetchedCategories
      .slice(0, 4)
      .map((category, index) => ({
        id: (category.categoryId || category.id || `category-${index}`)?.toString(),
        name: category.categoryName || category.name || ' not found',
        products: category.productCount || 0,
        image: category.imageName && category.imageName.trim() !== ''
          ?  `${IMAGES_URL}${category.imageName}`   // ✅ FIXED - no double /products/ 
      : 'https://via.placeholder.com/300',
      }));
  }, [fetchedCategories]);

  const liveOffers = useMemo(
    () => [
      {
        id: '3',
        name: 'Colour Bright Redj',
        category: 'Cooking Ingredients',
        subcategory: 'Balish',
        packSize: '400g',
        originalPrice: '£22.99',
        currentPrice: '£20.20',
        price: '£20.20',
        offerText: 'Offer Ends in 1 Day',
        image: bottle,
      },
      {
        id: '4',
        name: 'Bay Leaves',
        category: 'Spice Bazaar',
        subcategory: 'Balish',
        packSize: '1kg',
        originalPrice: '£10.99',
        currentPrice: '£9.49',
        price: '£9.49',
        offerText: 'Offer Ends in 1 Day',
        image: Bag,
      },
      {
        id: '5',
        name: 'Organic Honey',
        category: 'Natural Foods',
        subcategory: 'Sweeteners',
        packSize: '500g',
        originalPrice: '£18.99',
        currentPrice: '£15.99',
        price: '£15.99',
        offerText: 'Offer Ends in 2 Days',
        image: bottle,
      },
      {
        id: '6',
        name: 'Garam Masala',
        category: 'Spice Bazaar',
        subcategory: 'Spices',
        packSize: '100g',
        originalPrice: '£10.49',
        currentPrice: '£8.49',
        price: '£8.49',
        offerText: 'Offer Ends in 3 Days',
        image: Bag,
      },
      {
        id: '7',
        name: 'Premium Olive Oil',
        category: 'Cooking Ingredients',
        subcategory: 'Oils',
        packSize: '750ml',
        originalPrice: '£25.99',
        currentPrice: '£22.99',
        price: '£22.99',
        offerText: 'Offer Ends in 1 Day',
        image: bottle,
      },
      {
        id: '8',
        name: 'Black Pepper',
        category: 'Spice Bazaar',
        subcategory: 'Spices',
        packSize: '200g',
        originalPrice: '£12.99',
        currentPrice: '£10.99',
        price: '£10.99',
        offerText: 'Offer Ends in 2 Days',
        image: Bag,
      },
    ],
    [],
  );

  // Memoize callback functions to prevent unnecessary re-renders
  const handleAddToCart = useCallback(
    product => {
      addToCart(product);
    },
    [addToCart],
  );

  const handleIncrement = useCallback(
    productId => {
      incrementItem(productId);
    },
    [incrementItem],
  );

  // ✅ FIXED: Safe decrement that checks count before decrementing
  const handleDecrement = useCallback(
    productId => {
      const currentCount = getItemQuantity(productId);
      if (currentCount > 1) {
        decrementItem(productId);
      } else if (currentCount === 1) {
        decrementItem(productId);
      }
    },
    [decrementItem, removeItem, getItemQuantity],
  );

  const handleRemove = useCallback(
    productId => {
      decrementItem(productId);
    },
    [decrementItem],
  );

  // Memoized counter button component
  const renderCounterButton = useCallback(
    product => {
      const count = getItemQuantity(product.id);
      const buttonStyles = isTablet ? tabletStyles : styles;

      if (count === 0) {
        return (
        
          <LinearGradient
          colors={['#000000', '#252525', '#3a3a3a']}
          start={{ x: 0, y: 1 }}
          end={{ x: 1, y: 0 }}
          style={buttonStyles.addButton}
        >
          <TouchableOpacity
            onPress={() => handleAddToCart(product)}
            activeOpacity={0.7}
            style={{
              width: '100%',
              height: '100%',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <PlusIcon
                width={isTablet ? 25: 15}
                height={isTablet ? 25: 15}
              />
          </TouchableOpacity>
        </LinearGradient>
        

        );
      } else if (count === 1) {
        return (
          <View style={buttonStyles.counterContainer}>
            <TouchableOpacity
              style={buttonStyles.deleteButton}
              onPress={() => handleRemove(product.id)}
              activeOpacity={0.7}
            >
              <Delete width={isTablet ? 25 : 25} height={isTablet ? 25 : 25} />
            </TouchableOpacity>
            <Text style={buttonStyles.counterText}>{count}</Text>
            <TouchableOpacity
              style={buttonStyles.incrementButton}
              onPress={() => handleIncrement(product.id)}
              activeOpacity={0.7}
            >
              <PlusIcon
                width={isTablet ? 25: 15}
                height={isTablet ? 25: 15}
              />
              
            </TouchableOpacity>
          </View>
        );
      } else {
        return (
          <View style={buttonStyles.counterContainer}>
            <TouchableOpacity
              style={buttonStyles.decrementButton}
              onPress={() => handleDecrement(product.id)}
              activeOpacity={0.7}
            >
              <Minusicon
                width={isTablet ? 25: 15}
                height={isTablet ? 25 : 15}
              />
            </TouchableOpacity>
            <Text style={buttonStyles.counterText}>{count}</Text>
            <TouchableOpacity
              style={buttonStyles.incrementButton}
              onPress={() => handleIncrement(product.id)}
              activeOpacity={0.7}
            >
              <PlusIcon
                width={isTablet ? 25 : 15}
                height={isTablet ? 25 : 15}
              />
            </TouchableOpacity>
          </View>
        );
      }
    },
    [
      getItemQuantity,
      handleAddToCart,
      handleIncrement,
      handleDecrement,
      handleRemove,
      isTablet,
    ],
  );

  // Updated category render with tablet support
const renderCategory = useCallback(
  ({ item }) => {
    const categoryStyles = isTablet ? tabletStyles : styles;

    const handlePress = () => {
      if (item.screen === 'Browse') {
        handleViewAllNewArrivals();
      } else {
        navigation.navigate(item.screen);
      }
    };

 return (
  <TouchableOpacity
    style={categoryStyles.categoryCardContainer}
    onPress={handlePress}
    activeOpacity={0.8}
  >
    <Image source={item.img} style={categoryStyles.categoryImage} />
    <View style={categoryStyles.categoryCard}>
      <Text style={categoryStyles.categoryText}>{item.title}</Text>
    </View>
  </TouchableOpacity>
);
  },
  [navigation, isTablet, handleViewAllNewArrivals],
);

  // New render function for New Arrival products with tablet support
  const renderNewArrivalProduct = useCallback(
    ({ item }) => {
      const productStyles = isTablet ? tabletStyles : styles;
  
      return (
        <View style={productStyles.newArrivalProductCard}>
          <TouchableOpacity
            onPress={() =>
              navigation.navigate('SingleProduct', { product: item })
            }
            activeOpacity={0.8}
          >
            <View style={productStyles.productImageContainer}>
           <Image
  source={item.image}
  style={productStyles.productImage}
  resizeMode="cover"
/>
            </View>
          </TouchableOpacity>
          
          {/* ✅ Product name with truncation */}
          <Text 
            style={productStyles.productName}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {item.name.length > 24 ? item.name.substring(0, 21) + '..' : item.name}
          </Text>
          
          <View style={productStyles.productTags}>
          <Text
    style={productStyles.productTag}
    numberOfLines={1}
    ellipsizeMode="tail"
  >
    {item.category && item.category.length > 10
      ? item.category.substring(0, 10) + '..'
      : item.category}
  </Text>
  <Text
    style={productStyles.productTag}
    numberOfLines={1}
    ellipsizeMode="tail"
  >
    {item.brand && item.brand.length > 10
      ? item.brand.substring(0, 10) + '..'
      : item.brand}
  </Text>


</View>
          
          <Text style={productStyles.packSize}>
            Pack Size:{' '}
            <Text style={productStyles.packSizeValue}>{item.packSize}</Text>
          </Text>
          
          <View style={productStyles.productFooter}>
            <Text style={productStyles.productPrice}>{item.price}</Text>
            {renderCounterButton(item)}
          </View>
        </View>
      );
    },
    [navigation, renderCounterButton, isTablet],
  );

  const renderLiveOffer = useCallback(
    ({ item }) => {
      const offerStyles = isTablet ? tabletStyles : styles;

      return (
      

        <View style={offerStyles.liveOfferProductCard}>
  <View style={offerStyles.offerBadge}>
    <Text style={offerStyles.offerBadgeText}>{item.offerText}</Text>
  </View>

  <TouchableOpacity
    onPress={() => navigation.navigate('SingleProduct', { product: item })}
    activeOpacity={0.8}
  >
    <View style={offerStyles.productImageContainer}>
      <Image
        source={item.image}
        style={offerStyles.productImage}
        resizeMode="cover"
      />
    </View>
  </TouchableOpacity>

  {/* ✅ Product name with horizontal scroll if longer than 21 characters */}
  {item.name.length > 21 ? (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={true}
      contentContainerStyle={{ flexGrow: 1 }}
      style={{ maxWidth: 170 }}
    >
      <Text
        style={[offerStyles.productName, { width: 'auto', paddingRight: 20 }]}
        numberOfLines={1}
      >
        {item.name}
      </Text>
    </ScrollView>
  ) : (
    <Text style={offerStyles.productName}>{item.name}</Text>
  )}

  <View style={offerStyles.productTags}>
    <Text style={offerStyles.productTag}>{item.category}</Text>
    <Text style={offerStyles.productTag}>{item.subcategory}</Text>
  </View>

  <Text style={offerStyles.packSize}>
    Pack Size:{' '}
    <Text style={offerStyles.packSizeValue}>{item.packSize}</Text>
  </Text>

  <View style={offerStyles.priceContainer}>
    <Text style={offerStyles.wasText}>
      Was:{' '}
      <Text style={offerStyles.originalPrice}>
        {item.originalPrice}
      </Text>
    </Text>
    <Text style={offerStyles.nowText}>Now:</Text>
  </View>

  <View style={offerStyles.productFooter}>
    <Text style={offerStyles.productPrice}>{item.currentPrice}</Text>
    {renderCounterButton(item)}
  </View>
</View>

      );
    },
    [navigation, renderCounterButton, isTablet],
  );

  const renderProductCategory = useCallback(
    ({ item }) => {
      const catStyles = isTablet ? tabletStyles : styles;
  
      return (
        <TouchableOpacity
          key={item.id}
          style={catStyles.productCategoryItem}
          activeOpacity={0.8}
          onPress={() => handleCategoryPress(item.name)}
        >
          <View style={catStyles.productCategoryImageContainer}>
            <Image
              source={{ uri: item.image }}
              style={catStyles.productCategoryImage}
            />
          </View>
          <Text style={catStyles.productCategoryName}>{item.name}</Text>
          <Text style={catStyles.productCategoryCount}>
            {item.products} Products
          </Text>
        </TouchableOpacity>
      );
    },
    [isTablet, handleCategoryPress],
  );

  return (
    //commint the three line and remove alos the last   </> and also the first scroolview chnage to safeareaview
   
    <>
       <View style={{ height: StatusBar.currentHeight, backgroundColor: "#000" }} />
       <StatusBar backgroundColor="#000" barStyle="light-content" />
       
    <ScrollView style={styles.container}>
  
      {/* <StatusBar
        barStyle={Platform.OS === 'ios' ? 'light-content' : 'dark-content'}
        backgroundColor={Platform.OS === 'android' ? '#455625' : 'transparent'}
        translucent={Platform.OS === 'android'}
      /> */}


      {/* Header */}
      <LinearGradient
    colors={['#000000', '#000000', '#000000']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={isTablet ? tabletStyles.header : styles.header}
      >
        <View
          style={isTablet ? tabletStyles.logoContainer : styles.logoContainer}
        >
          {/* <UnitedFoodLogo /> */}
          <Fivestarheaderlogo width={isTablet ? 240 : 180} height={isTablet ? 50 : 37} />
        </View>

        <View
          style={
            isTablet ? tabletStyles.searchContainer : styles.searchContainer
          }
        >
          <TouchableOpacity
            style={isTablet ? tabletStyles.searchBar : styles.searchBar}
            onPress={() => navigation.navigate('Search')}
            activeOpacity={0.7}
          >
            <Text
              style={
                isTablet
                  ? tabletStyles.searchPlaceholder
                  : styles.searchPlaceholder
              }
            >
              Search
            </Text>
            <Searchicon
              width={isTablet ? 30 : 15}
              height={isTablet ? 30 : 15}
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate('Notifications')}
            style={
              isTablet
                ? tabletStyles.notificationButton
                : styles.notificationButton
            }
            activeOpacity={0.7}
          >
            <Image
              source={notificationIcon}
              style={
                isTablet
                  ? tabletStyles.logoNotification
                  : styles.logoNotification
              }
            />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Main ScrollView with optimizations */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={
          isTablet ? tabletStyles.scrollContent : styles.scrollContent
        }
        showsVerticalScrollIndicator={false}
        bounces={true}
        bouncesZoom={false}
        alwaysBounceVertical={false}
        overScrollMode="auto"
        scrollEventThrottle={16}
        removeClippedSubviews={Platform.OS === 'android'}
        nestedScrollEnabled={true}
        keyboardShouldPersistTaps="handled"
      >
        {/* Banner Slider */}
        <View
          style={
            isTablet ? tabletStyles.bannerContainer : styles.bannerContainer
          }
        >
          <FlatList
            ref={sliderRef}
            data={bannerImages}
            renderItem={renderBannerItem}
            keyExtractor={item => item.id}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={onSlideChange}
          />
          <View style={isTablet ? tabletStyles.bannerDots : styles.bannerDots}>
            {bannerImages.map((item, index) => (
              <View
                key={`banner-dot-${item.id}-${index}`}
                style={[
                  isTablet ? tabletStyles.dot : styles.dot,
                  currentSlide === index &&
                    (isTablet ? tabletStyles.activeDot : styles.activeDot),
                ]}
              />
            ))}
          </View>
        </View>

        {/* Categories - Tablet optimized to cover full screen */}
        <View
          style={
            isTablet
              ? tabletStyles.categoriesContainer
              : styles.categoriesContainer
          }
        >
          <FlatList
            data={categories}
            renderItem={renderCategory}
            keyExtractor={item => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={
              isTablet ? tabletStyles.categoriesGrid : styles.categoriesGrid
            }
            removeClippedSubviews={Platform.OS === 'android'}
            maxToRenderPerBatch={4}
            windowSize={5}
            initialNumToRender={4}
            scrollEnabled={!isTablet}
          />
        </View>

        {/* New Arrival Section */}
        <View
          style={isTablet ? tabletStyles.sectionHeader : styles.sectionHeader}
        >
          <Text
            style={isTablet ? tabletStyles.sectionTitle : styles.sectionTitle}
          >
            New Arrival
          </Text>
     
          <TouchableOpacity
  style={isTablet ? tabletStyles.viewAllContainer : styles.viewAllContainer}
  onPress={handleViewAllNewArrivals}
  activeOpacity={0.7}
>
  <Text style={isTablet ? tabletStyles.viewAllText : styles.viewAllText}>
    View All
  </Text>
  <Image
    source={arrow}
    style={isTablet ? tabletStyles.arrowImage : styles.arrowImage}
  />
</TouchableOpacity>

        </View>

        {/* New Arrival Products with Horizontal Scroll */}
        <View
          style={
            isTablet
              ? tabletStyles.newArrivalContainer
              : styles.newArrivalContainer
          }
        >
          <FlatList
            data={newArrivalProducts}
            renderItem={renderNewArrivalProduct}
            keyExtractor={item => `new-arrival-${item.id}`}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={
              isTablet
                ? tabletStyles.newArrivalScrollContent
                : styles.newArrivalScrollContent
            }
            removeClippedSubviews={Platform.OS === 'android'}
            maxToRenderPerBatch={4}
            windowSize={5}
            initialNumToRender={4}
          />
        </View>

        {/* Product Categories Section - Tablet: Horizontal Scroll in One Row */}
        <View style={isTablet ? tabletStyles.newSection : styles.newSection}>
          <View
            style={isTablet ? tabletStyles.sectionHeader : styles.sectionHeader}
          >
            <Text
              style={isTablet ? tabletStyles.sectionTitle : styles.sectionTitle}
            >
              Product Categories
            </Text>
            <TouchableOpacity
  style={isTablet ? tabletStyles.viewAllContainer : styles.viewAllContainer}
  onPress={handleViewAll}
  activeOpacity={0.7}
>
  <Text style={isTablet ? tabletStyles.viewAllText : styles.viewAllText}>
    View All
  </Text>
  <Image
    source={arrow}
    style={isTablet ? tabletStyles.arrowImage : styles.arrowImage}
  />
</TouchableOpacity>
          </View>

          {isTablet ? (
            // Tablet: Horizontal scroll
            <FlatList
              data={productCategories}
              renderItem={renderProductCategory}
              keyExtractor={(item, index) => item.id || `product-category-${index}`}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={tabletStyles.productCategoryScrollContent}
              removeClippedSubviews={Platform.OS === 'android'}
            />
          ) : (
            // Mobile: Grid layout
            <View style={styles.productCategoryGrid}>
            {productCategories.map((item, index) => (
    <TouchableOpacity
      key={item.id || `product-category-${index}`}
      style={styles.productCategoryItem}
      activeOpacity={0.8}
      onPress={() => handleCategoryPress(item.name)}
    >
      <View style={styles.productCategoryImageContainer}>
        <Image
         source={{ uri: item.image }}
          style={styles.productCategoryImage}
          loadingIndicatorSource={{
            uri: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
          }}
        />
      </View>
      <Text style={styles.productCategoryName}>{item.name}</Text>
      <Text style={styles.productCategoryCount}>
        {item.products} Products
      </Text>
    </TouchableOpacity>
  ))}
            </View>
          )}
        </View>

        {/* Live Offers Section with Horizontal Scroll */}
        <View style={isTablet ? tabletStyles.newSection : styles.newSection}>
          <View
            style={isTablet ? tabletStyles.sectionHeader : styles.sectionHeader}
          >
            <Text
              style={isTablet ? tabletStyles.sectionTitle : styles.sectionTitle}
            >
              Live Offers
            </Text>
            <TouchableOpacity
              style={
                isTablet
                  ? tabletStyles.viewAllContainer
                  : styles.viewAllContainer
              }
              onPress={() => navigation.navigate('Offers')}
              activeOpacity={0.7}
            >
              <Text
                style={isTablet ? tabletStyles.viewAllText : styles.viewAllText}
              >
                View All
              </Text>
              <Image
                source={arrow}
                style={isTablet ? tabletStyles.arrowImage : styles.arrowImage}
              />
            </TouchableOpacity>
          </View>
          <View
            style={
              isTablet
                ? tabletStyles.liveOffersContainer
                : styles.liveOffersContainer
            }
          >
            <FlatList
              data={liveOffers}
              renderItem={renderLiveOffer}
              keyExtractor={item => `live-offer-${item.id}`}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={
                isTablet
                  ? tabletStyles.liveOffersScrollContent
                  : styles.liveOffersScrollContent
              }
              removeClippedSubviews={Platform.OS === 'android'}
              maxToRenderPerBatch={4}
              windowSize={5}
              initialNumToRender={4}
            />
          </View>
        </View>
      </ScrollView>
    </ScrollView>
    </>
  );
}; 

// MOBILE STYLES
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    width: '100%',
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: Platform.OS === 'ios' ? 10 : 5,
    height: Platform.OS === 'ios' ? 110 : 100,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 4,
    marginTop: Platform.OS === 'ios' ? 0 : 5,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    justifyContent: 'space-between',
  },
  searchBar: {
    flex: 1,
    justifyContent: 'space-between',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 25,
    paddingHorizontal: 10,
    height: 30,
    marginRight: 10,
    margin: 10,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  searchPlaceholder: {
    fontSize: 12,
    fontFamily: font.regular,
    color: '#717171',
    fontWeight:'400',
    marginLeft: 6,
  },
  notificationButton: {
    padding: 8,
  },
  logoNotification: {
    width: 18,
    height: 18,
    
  },

  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 8,
    paddingBottom: Platform.OS === 'ios' ? 130 : 120,
  },

  bannerContainer: {
    marginTop: 5,
    marginBottom: 10,
  },
  bannerSlide: {
    borderRadius: 12,
    height: 198,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 8,
  },
  bannerImage: {
    width: 366,
    height: 158,
    borderRadius: 12,
    opacity: 1,
  },
  bannerDots: {
    paddingTop: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dot: {
    marginTop: -18,
    width: 40,
    height: 3,
    backgroundColor: '#D9D9D9',
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: 'black',
    width: 40,
  },

  categoriesContainer: {
    paddingHorizontal: 10,
    marginTop: 7,
    maxWidth: 400,
  
  },
  categoriesGrid: {
    paddingRight: 10,
    marginBottom:12
  },
  categoryCardContainer: {
    marginTop: 8,
    alignItems: 'center',
    marginRight: 4,
    width: 86,
    height: 72,
    paddingTop: 20,
   
  },
  categoryCard: {
    backgroundColor: 'black',
    borderTopRightRadius: 27,
    borderTopLeftRadius: 27,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    width: 86,
    height: 47,
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  categoryImage: {
    width: 50,
    height: 50,
    position: 'absolute',
    top: -15,
    zIndex: 1,
  },
  categoryText: {
    fontSize: 10,
    fontFamily: font.semibold,
    fontWeight: Platform.OS === 'ios' ? '800' : 'bold',
    textAlign: 'center',
    color: '#fff',
    marginTop: 5,
  },

  sectionHeader: {
    marginLeft: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: 'black',
  },
  viewAllContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewAllText: {
    fontSize: 12,
    fontFamily: font.medium,
    color: '#7E7E7E',
    fontWeight: '500',
  },
  arrowImage: {
    marginRight: 10,
    marginLeft: 5,
    width: 10,
    height: 10,
  },

  newArrivalContainer: {
    marginBottom: 15,
  },
  newArrivalScrollContent: {
    paddingLeft: 1,
    paddingRight: 3,
  },

  liveOffersContainer: {
    marginBottom: 15,
  },
  liveOffersScrollContent: {
    paddingRight: 3,
  },

  newArrivalProductCard: {
    // backgroundColor: 'white',
    // borderRadius: 10,
    // padding: 7,
    // width: 183,
    // marginBottom: 15,


    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 6,
    margin: 4,
    borderWidth: 0.2,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    minWidth: (Dimensions.get('window').width - 40) / 2,

    borderWidth: Platform.OS === 'ios' ? 0 : 0.1,
    marginHorizontal: 3,
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  liveOfferProductCard: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 7,
    marginLeft: 1,
    width: 176,
    marginBottom: 15,
    borderWidth: Platform.OS === 'ios' ? 0 : 0.1,
    marginHorizontal: 5,
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  productImageContainer: {
    alignItems: 'center',
  },
  productImage: {
    width: 164,
    height: 140,


  },
  productName: {
    fontSize: 16,
    fontFamily: font.medium,
    fontWeight: '500',
    color: 'black',
    marginBottom: 5,
  },
  productTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  productTag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
    fontSize: 10,
    fontFamily: font.medium,
    fontWeight: '500',
    color: 'black',
    marginRight: 4,
    marginBottom: 2,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  packSize: {
    fontSize: 12,
    fontFamily: font.regular,
    color: '#000',
    marginBottom: 10,
    fontWeight: '400',
  },
  packSizeValue: {
    fontSize: 12,
    fontFamily: font.medium,
    fontWeight: '500',
    color: 'black',
  },
  productFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  productPrice: {
    fontSize: 20,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: 'black',
  },
  addButton: {
    backgroundColor: 'black',
    width: 30,
    height: 30,
    borderRadius: 5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  counterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D9D9D9',
    borderRadius: 5,
    paddingVertical: 2,
  },
  counterText: {
    fontSize: 14,
    fontFamily: font.bold,
    fontWeight: 'bold',
    color: '#333',
    marginHorizontal: 2,
    minWidth: 20,
    textAlign: 'center',
  },
  incrementButton: {
    backgroundColor: 'black',
    width: 28,
    height: 28,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  decrementButton: {
    backgroundColor: 'black',
    width: 28,
    height: 28,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: '#D9D9D9',
    width: 28,
    height: 28,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  offerBadge: {
    position: 'absolute',
    top: 3,
    right: 4,
    backgroundColor: 'yellow',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    zIndex: 1,
  },
  offerBadgeText: {
    color: 'red',
    fontSize: 10,
    // fontFamily: font.regular,
    fontWeight: '500',
  },
  priceContainer: {
    marginBottom: 8,
  },
  wasText: {
    fontSize: 15,
     color: '#000000',
    marginBottom: 2,
  },
  originalPrice: {
    fontSize: 12,
    fontFamily: font.medium,
    color: 'black',
    fontWeight: '500',
    textDecorationLine: 'line-through',
  },
  nowText: {
    fontSize: 12,
    fontFamily: font.regular,
    color: 'black',
    marginBottom: 1,
  },
  newSection: {
    marginTop: 1,
    paddingHorizontal: 8,
  },
  productCategoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
  },
  productCategoryItem: {
    alignItems: 'center',
    width: '45%',
    marginBottom: 20,
  },
  productCategoryImageContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    overflow: 'hidden',
    marginBottom: 12,
    borderColor: '#D9D9D9',
    borderWidth: 5,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  productCategoryImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  productCategoryName: {
    fontSize: 14,
    fontFamily: font.medium,
    fontWeight: '500',
    color: 'black',
    textAlign: 'center',
    marginBottom: 4,
  },
  productCategoryCount: {
    fontSize: 12,
    fontFamily: font.regular,
    color: '#454545',
    textAlign: 'center',
    fontWeight: '400',
  },
});

// ==========================================
// TABLET STYLES
// ==========================================
const tabletStyles = StyleSheet.create({
  // Header styles for tablet
  header: {
    width: '100%',
    paddingHorizontal: 40,
    paddingBottom: 30,
    paddingTop: Platform.OS === 'ios' ? 15 : 10,
    height: Platform.OS === 'ios' ? 140 : 130,
    borderBottomLeftRadius: 50,
    borderBottomRightRadius: 50,
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 1,
    marginTop: Platform.OS === 'ios' ? 0 : 10,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    maxWidth: 800,
    justifyContent: 'space-between',
  },
  searchBar: {
    flex: 1,
    justifyContent: 'space-between',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 30,
    paddingHorizontal: 20,
    height: 50,
    marginRight: 15,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  searchPlaceholder: {
    fontSize: 20,
    fontFamily: font.regular,
    color: 'black',
    marginLeft: 10,
  },

  notificationButton: {},
  logoNotification: {
    width: 28,
    height: 28,
  },

  scrollContent: {
    paddingHorizontal: 30,
    paddingBottom: 150,
  },

  // Banner styles for tablet
  bannerContainer: {
    marginTop: 15,
    marginBottom: 20,
  },
  bannerSlide: {
    borderRadius: 20,
    height: 350,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 16,
  },
  bannerImage: {
    width: '100%',
    height: 280,
    borderRadius: 20,
    opacity: 1,
  },
  bannerDots: {
    paddingTop: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dot: {
    marginTop: -25,
    width: 60,
    height: 5,
    backgroundColor: '#D9D9D9',
    marginHorizontal: 6,
    borderRadius: 3,
  },
  activeDot: {
    backgroundColor: 'black',
    width: 60,
  },

  // Categories - Full screen width for tablet
  categoriesContainer: {
    paddingHorizontal: 30,
    marginTop: 20,
    marginBottom: 10,
  },
  categoriesGrid: {
    justifyContent: 'space-between',
    width: '100%',
  },
  categoryCardContainer: {
    marginTop: 12,
    alignItems: 'center',
    width: 160,
    height: 130,
    paddingTop: 35,
  },
  categoryCard: {
    backgroundColor: 'black',
    borderTopRightRadius: 40,
    borderTopLeftRadius: 40,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    width: 160,
    height: 85,
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.15,
        shadowRadius: 5,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  categoryImage: {
    width: 85,
    height: 85,
    position: 'absolute',
    top: -25,
    zIndex: 1,
  },
  categoryText: {
    fontSize: 20,
    fontFamily: font.semibold,
    fontWeight: Platform.OS === 'ios' ? '800' : '600',
    textAlign: 'center',
    color: '#fff',
    marginTop: 8,
    lineHeight: 18,
  },

  // Section headers for tablet
  sectionHeader: {
    marginLeft: 30,
    marginRight: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 28,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: 'black',
  },
  viewAllContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewAllText: {
    fontSize: 24,
    fontFamily: font.regular,
    color: '#666',
    fontWeight: '500',
  },
  arrowImage: {
    marginRight: 15,
    marginLeft: 8,
    width: 20,
    height: 20,
  },

  // New Arrival - Increased height for tablet
  newArrivalContainer: {
    marginBottom: 25,
  },
  newArrivalScrollContent: {
    paddingLeft: 1,
    paddingRight: 30,
  },
  newArrivalProductCard: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 12,
    width: 238,
    height: 400,
    marginRight: 12,

    borderWidth: Platform.OS === 'ios' ? 0 : 0.1,
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
      },
    }),
  },

  // Live Offers - Increased height for tablet
  liveOffersContainer: {
    marginBottom: 25,
  },
  liveOffersScrollContent: {
    paddingLeft: 1,
    paddingRight: 30,
  },
  liveOfferProductCard: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 12,
    width: 233,
    height: 450,
    marginRight: 20,
    borderWidth: Platform.OS === 'ios' ? 0 : 0.1,
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
      },
    }),
  },

  // Product card common styles for tablet
  productImageContainer: {
    alignItems: 'center',
    marginBottom: 15,
  },
  productImage: {
    width: 180,
    height: 200,
  },
  productName: {
    fontSize: 23,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: 'black',
    marginBottom: 5,
  },
  productTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  productTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    fontSize: 13,
    fontFamily: font.medium,
    fontWeight: '500',
    color: 'black',
    marginRight: 6,
    marginBottom: -3,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  packSize: {
    fontSize: 18,
    fontFamily: font.regular,
    color: '#000',
    marginBottom: 3,
    fontWeight: '400',
  },
  packSizeValue: {
    fontSize: 15,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: 'black',
  },
  productFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 'auto',
  },
  productPrice: {
    fontSize: 26,
    fontFamily: font.bold,
    fontWeight: '700',
    color: 'black',
  },

  // Buttons for tablet
  addButton: {
    backgroundColor: '#A7C257',
    width: 45,
    height: 45,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  counterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D9D9D9',
    borderRadius: 8,
    paddingVertical: 4,
  },
  counterText: {
    fontSize: 18,
    fontFamily: font.bold,
    fontWeight: 'bold',
    color: '#333',
    marginHorizontal: 0,
    minWidth: 30,
    textAlign: 'center',
  },
  incrementButton: {
    backgroundColor: 'black',
    width: 40,
    height: 40,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  decrementButton: {
    backgroundColor: 'black',
    width: 40,
    height: 40,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: '#D9D9D9',
    width: 40,
    height: 40,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Offer badge for tablet
  offerBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#FF2E09',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    zIndex: 1,
  },
  offerBadgeText: {
    color: 'white',
    fontSize: 14,
    fontFamily: font.medium,
    fontWeight: '500',
  },
  priceContainer: {
    marginBottom: 12,
  },
  wasText: {
    fontSize: 17,
    fontFamily: font.regular,
    color: 'black',
    marginBottom: 4,
  },
  originalPrice: {
    fontSize: 16,
    fontFamily: font.medium,
    color: 'black',
    fontWeight: '500',
    textDecorationLine: 'line-through',
  },
  nowText: {
    fontSize: 17,
    fontFamily: font.regular,
    color: 'black',
    marginBottom: -3,
  },

  // Product Categories - Horizontal scroll for tablet
  newSection: {
    marginTop: 30,
    paddingHorizontal: 0,
  },
  productCategoryScrollContent: {
    paddingLeft: 30,
    paddingRight: 30,
  },
  productCategoryItem: {
    alignItems: 'center',
    marginRight: 40,
    width: 180,
  },
  productCategoryImageContainer: {
    width: 160,
    height: 160,
    borderRadius: 75,
    overflow: 'hidden',
    marginBottom: 15,
    borderColor: '#D9D9D9',
    borderWidth: 6,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 6,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  productCategoryImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  productCategoryName: {
    fontSize: 22,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: 'black',
    textAlign: 'center',
    marginBottom: 6,
  },
  productCategoryCount: {
    fontSize: 18,
    fontFamily: font.regular,
    color: '#454545',
    textAlign: 'center',
    fontWeight: '400',
  },
});

export default Home;



























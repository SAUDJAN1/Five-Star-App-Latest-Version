// Recent.jsx - Optimized with Caching for Fast Loading
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Dimensions,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/Ionicons';
import { getUserOrders, getProductById } from '../../api/OrderService';
import { font } from '../../Assets/fonts';
import { IMAGES_URL } from '../../constant/constant';

const { width: screenWidth } = Dimensions.get('window');
const isTablet = screenWidth >= 768;

// Cache keys
const CACHE_KEYS = {
  LATEST_ORDER: 'cached_latest_order',
  PRODUCT_IMAGES: 'cached_product_images',
  LAST_FETCH: 'last_order_fetch_time',
};

// Cache duration (5 minutes)
const CACHE_DURATION = 5 * 60 * 1000;

// Color Scheme
const COLORS = {
  delivery: {
    primary: '#3B82F6',
    light: '#DBEAFE',
    dark: '#1D4ED8',
  },
  collection: {
    primary: '#22C55E',
    light: '#DCFCE7',
    dark: '#166534',
  },
};

const Recent = () => {
  const navigation = useNavigation();
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const [latestOrder, setLatestOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [userID, setUserID] = useState(null);
  const [productImages, setProductImages] = useState({}); // Store ALL product images
  const [isLoadingImages, setIsLoadingImages] = useState(false);

  const { width: currentWidth } = dimensions;
  const isCurrentTablet = currentWidth >= 768;

  // Handle dimension changes
  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  // Load user ID and cached data on mount
  useEffect(() => {
    initializeData();
  }, []);

  // Refresh data when screen comes into focus (but use cache if recent)
  useFocusEffect(
    useCallback(() => {
      if (userID) {
        checkAndRefreshData(userID);
      }
    }, [userID])
  );

  // ✅ Initialize: Load cached data first, then fetch fresh data
  const initializeData = async () => {
    try {
      // Step 1: Load cached data immediately (instant display)
      const [cachedOrder, cachedImages] = await Promise.all([
        AsyncStorage.getItem(CACHE_KEYS.LATEST_ORDER),
        AsyncStorage.getItem(CACHE_KEYS.PRODUCT_IMAGES),
      ]);

      if (cachedOrder) {
        const order = JSON.parse(cachedOrder);
        setLatestOrder(order);
        console.log('⚡ Loaded cached order:', order.orderID);
      }

      if (cachedImages) {
        const images = JSON.parse(cachedImages);
        setProductImages(images);
        console.log('⚡ Loaded cached images:', Object.keys(images).length);
      }

      // Show cached data immediately
      if (cachedOrder) {
        setIsLoading(false);
      }

      // Step 2: Load user ID and fetch fresh data
      const userData = await AsyncStorage.getItem('userData');
      if (userData) {
        const user = JSON.parse(userData);
        const id = user.userProfileId || user.UserID || user.userId;
        setUserID(id);
        
        // Fetch fresh data in background
        fetchLatestOrder(id, !cachedOrder);
      } else {
        setIsLoading(false);
      }
    } catch (error) {
      console.error('Error initializing:', error);
      setIsLoading(false);
    }
  };

  // ✅ Check if cache is still valid, refresh if needed
  const checkAndRefreshData = async (uid) => {
    try {
      const lastFetch = await AsyncStorage.getItem(CACHE_KEYS.LAST_FETCH);
      const now = Date.now();
      
      // If cache is older than CACHE_DURATION, refresh
      if (!lastFetch || (now - parseInt(lastFetch)) > CACHE_DURATION) {
        console.log('🔄 Cache expired, refreshing...');
        fetchLatestOrder(uid, false);
      } else {
        console.log('✅ Using cached data (still fresh)');
      }
    } catch (error) {
      fetchLatestOrder(uid, false);
    }
  };

  // ✅ Fetch product image (with caching)
  const fetchProductImage = async (productID) => {
    try {
      // Check if already cached in state
      if (productImages[productID]) {
        return productImages[productID];
      }

      const productData = await getProductById(productID);
      
      if (productData && productData.length > 0) {
        const product = productData[0];
        
        if (product.prodImages && product.prodImages.length > 0) {
          const imageName = product.prodImages[0].imageName;
          if (imageName && imageName !== 'default.webp') {
            return `${IMAGES_URL}${imageName}`;
          }
        }
      }
      return null;
    } catch (error) {
      console.log('⚠️ Could not fetch product image:', error.message);
      return null;
    }
  };

  // ✅ Fetch ALL product images in parallel
  const fetchAllProductImages = async (items) => {
    if (!items || items.length === 0) return {};

    setIsLoadingImages(true);
    const images = { ...productImages };

    try {
      // Fetch all images in parallel
      const imagePromises = items.map(async (item) => {
        const productID = item.productID;
        
        // Skip if already have image
        if (images[productID]) {
          return { productID, imageUrl: images[productID] };
        }

        const imageUrl = await fetchProductImage(productID);
        return { productID, imageUrl };
      });

      const results = await Promise.all(imagePromises);
      
      // Update images object
      results.forEach(({ productID, imageUrl }) => {
        if (imageUrl) {
          images[productID] = imageUrl;
        }
      });

      // Cache images
      await AsyncStorage.setItem(CACHE_KEYS.PRODUCT_IMAGES, JSON.stringify(images));
      
      setProductImages(images);
      console.log('✅ Fetched all product images:', Object.keys(images).length);
      
      return images;
    } catch (error) {
      console.error('❌ Error fetching images:', error);
      return images;
    } finally {
      setIsLoadingImages(false);
    }
  };

  // ✅ Optimized fetch latest order
  const fetchLatestOrder = async (id, showLoading = true) => {
    const uid = id || userID;
    if (!uid) {
      setIsLoading(false);
      return;
    }

    if (showLoading) {
      setIsLoading(true);
    }

    try {
      console.log('🔄 Fetching latest order for user:', uid);
      
      const allOrders = await getUserOrders(uid);
      
      if (!allOrders || allOrders.length === 0) {
        console.log('📭 No orders found');
        setLatestOrder(null);
        setProductImages({});
        await AsyncStorage.removeItem(CACHE_KEYS.LATEST_ORDER);
        await AsyncStorage.removeItem(CACHE_KEYS.PRODUCT_IMAGES);
        return;
      }

      // Group orders by orderID
      const groupedOrders = groupOrdersByOrderID(allOrders);
      const ordersArray = Object.values(groupedOrders);
      
      // Sort by date (newest first)
      ordersArray.sort((a, b) => new Date(b.dateEntered) - new Date(a.dateEntered));
      
      // Take ONLY the latest order
      const mostRecentOrder = ordersArray[0];
      
      console.log('✅ Latest order:', mostRecentOrder.orderID);
      
      // Update state
      setLatestOrder(mostRecentOrder);
      
      // Cache order
      await AsyncStorage.setItem(CACHE_KEYS.LATEST_ORDER, JSON.stringify(mostRecentOrder));
      await AsyncStorage.setItem(CACHE_KEYS.LAST_FETCH, Date.now().toString());
      
      // Fetch ALL product images in parallel (for both Recent and OrderDetails)
      fetchAllProductImages(mostRecentOrder.items);
      
    } catch (error) {
      console.error('❌ Error fetching orders:', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const groupOrdersByOrderID = (ordersList) => {
    const grouped = {};
    
    ordersList.forEach(order => {
      const id = order.orderID;
      
      if (!grouped[id]) {
        grouped[id] = {
          orderID: order.orderID,
          userID: order.UserID,
          customerID: order.customerID,
          customerName: order.customerName,
          dateEntered: order.dateEntered,
          orderTotal: order.orderTotal,
          deliveryCharges: order.deliveryCharges,
          discount: order.discount,
          orderPointID: order.orderPointID,
          onlinePayment: order.onlinePayment,
          orderNotes: order.orderNotes,
          items: [],
        };
      }
      
      grouped[id].items.push({
        orderLine: order.orderLine,
        productID: order.productID,
        productName: order.productName || order.description,
        unitPrice: order.unitPrice,
        orderQty: order.orderQty,
        val: order.val,
        subCategoryID: order.subCategoryID,
        imageName: order.imageName,
      });
    });
    
    return grouped;
  };

  const onRefresh = () => {
    setIsRefreshing(true);
    // Force fresh fetch
    fetchLatestOrder(userID, false);
  };

  // Check if delivery order
  const isDeliveryOrder = (orderPointID) => {
    return orderPointID === 2 || orderPointID === 101;
  };

  // Get colors based on order type
  const getOrderColors = (orderPointID) => {
    return isDeliveryOrder(orderPointID) ? COLORS.delivery : COLORS.collection;
  };

  const getOrderTypeText = (orderPointID) => {
    return isDeliveryOrder(orderPointID) ? 'Delivery' : 'Collection';
  };

  const getOrderTypeIcon = (orderPointID) => {
    return isDeliveryOrder(orderPointID) ? 'car-sport' : 'storefront';
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return dateString;
    }
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }) + ', ' + date.toLocaleTimeString('en-GB', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });
    } catch {
      return dateString;
    }
  };

  // Calculate order total
  const calculateOrderTotal = (order) => {
    const subtotal = order.items.reduce((sum, item) => sum + parseFloat(item.val || 0), 0);
    const deliveryCharges = parseFloat(order.deliveryCharges || 0);
    const discount = parseFloat(order.discount || 0);
    return subtotal + deliveryCharges - discount;
  };

  // Get product names for display
  const getProductNames = (items) => {
    if (!items || items.length === 0) return 'No items';
    
    const names = items
      .slice(0, 2)
      .map(item => `${item.productName} x${item.orderQty || 1}`)
      .join(', ');
    
    return items.length > 2 ? names + '...' : names;
  };

  // Get total quantity of all items
  const getTotalQuantity = (items) => {
    if (!items) return 0;
    return items.reduce((sum, item) => sum + (parseInt(item.orderQty) || 1), 0);
  };

  // Get first product image from cache
  const getFirstProductImage = () => {
    if (!latestOrder?.items?.[0]) return null;
    const firstProductID = latestOrder.items[0].productID;
    return productImages[firstProductID] ? { uri: productImages[firstProductID] } : null;
  };

  // ✅ Navigate to order details with PRE-FETCHED images
  const navigateToOrderDetails = (order) => {
    // Transform order with pre-fetched images
    const orderData = {
      id: order.orderID,
      orderNumber: `#${order.orderID}`,
      productName: getProductNames(order.items),
      price: `£${calculateOrderTotal(order).toFixed(2)}`,
      date: formatDate(order.dateEntered),
      orderDateTime: formatDateTime(order.dateEntered),
      status: 'completed',
      statusLabel: 'Completed',
      statusColor: '#648F00',
      image: getFirstProductImage(),
      showQuantity: getTotalQuantity(order.items) > 1,
      quantity: `+${getTotalQuantity(order.items) - 1}`,
      actionText: 'Order Again',
      // ✅ Pass pre-fetched images for each item
      orderItems: order.items.map((item) => ({
        id: item.productID,
        productID: item.productID,
        name: item.productName,
        quantity: item.orderQty || 1,
        price: `£${parseFloat(item.val || 0).toFixed(2)}`,
        unitPrice: `£${parseFloat(item.unitPrice || 0).toFixed(2)}`,
        // ✅ Use pre-fetched image from cache
        image: productImages[item.productID] 
          ? { uri: productImages[item.productID] } 
          : null,
        subCategoryID: item.subCategoryID || 0,
      })),
      subtotal: `£${order.items.reduce((sum, item) => sum + parseFloat(item.val || 0), 0).toFixed(2)}`,
      deliveryFee: `£${parseFloat(order.deliveryCharges || 0).toFixed(2)}`,
      total: `£${calculateOrderTotal(order).toFixed(2)}`,
      paymentMethod: order.onlinePayment === 1 ? 'PayPal' : 'Cash',
      paymentStatus: 'Paid',
      // ✅ Pass all pre-fetched images for OrderDetails
      preloadedImages: productImages,
    };
    
    navigation.navigate('Orderdetails', { orderData });
  };

  // Navigate to all orders
  const navigateToAllOrders = () => {
    navigation.navigate('Stock');
  };

  const currentStyles = isCurrentTablet ? tabletStyles : styles;

  // Render the latest order card
  const renderOrderCard = () => {
    if (!latestOrder) return null;

    const orderColors = getOrderColors(latestOrder.orderPointID);
    const orderTypeText = getOrderTypeText(latestOrder.orderPointID);
    const orderIcon = getOrderTypeIcon(latestOrder.orderPointID);
    const totalQuantity = getTotalQuantity(latestOrder.items);
    const orderImage = getFirstProductImage();

    return (
      <View style={currentStyles.orderCard}>
        {/* Order Type Badge at Top */}
        <View style={[currentStyles.orderTypeBadgeTop, { backgroundColor: orderColors.light }]}>
          <Icon name={orderIcon} size={16} color={orderColors.primary} />
          <Text style={[currentStyles.orderTypeBadgeText, { color: orderColors.dark }]}>
            {orderTypeText} Order
          </Text>
        </View>

        <View style={currentStyles.productRow}>
          {/* Image Container */}
          <View style={currentStyles.imageContainer}>
            {isLoadingImages && !orderImage ? (
              <View style={currentStyles.placeholderImage}>
                <ActivityIndicator size="small" color="#999" />
              </View>
            ) : orderImage ? (
              <Image 
                source={orderImage}
                style={currentStyles.productImage}
                resizeMode="cover"
              />
            ) : (
              <View style={currentStyles.placeholderImage}>
                <Icon name="cube-outline" size={30} color="#CCC" />
              </View>
            )}
            {totalQuantity > 1 && (
              <View style={currentStyles.centerQuantity}>
                <Text style={currentStyles.quantityText}>+{totalQuantity - 1}</Text>
              </View>
            )}
          </View>

          {/* Product Info */}
          <View style={currentStyles.productInfo}>
            <View style={currentStyles.orderHeaderRow}>
              <Text style={currentStyles.orderNumber}>#{latestOrder.orderID}</Text>
              <View style={[currentStyles.statusBadge, { backgroundColor: '#648F00' }]}>
                <Text style={currentStyles.statusText}>Completed</Text>
              </View>
            </View>

            <Text style={currentStyles.productName} numberOfLines={2}>
              {getProductNames(latestOrder.items)}
            </Text>

            <View style={currentStyles.priceDateRow}>
              <Text style={currentStyles.price}>
                £{calculateOrderTotal(latestOrder).toFixed(2)}
              </Text>
              <Text style={currentStyles.date}>{formatDate(latestOrder.dateEntered)}</Text>
            </View>
          </View>
        </View>

        {/* Download Invoice Button */}
        <TouchableOpacity 
          onPress={() => navigateToOrderDetails(latestOrder)}
          style={{ borderRadius: 8 }}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={['#000000', '#333333']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={currentStyles.downloadButton}
          >
            <Text style={currentStyles.downloadButtonText}>Download Invoice</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Order Again Button */}
        <TouchableOpacity 
          style={currentStyles.secondaryButton}
          onPress={() => navigateToOrderDetails(latestOrder)}
          activeOpacity={0.8}
        >
          <Text style={currentStyles.secondaryButtonText}>Order Again</Text>
        </TouchableOpacity>
      </View>
    );
  };

  // Render empty state
  const renderEmptyState = () => (
    <View style={currentStyles.emptyContainer}>
      <View style={currentStyles.emptyIconContainer}>
        <Icon name="receipt-outline" size={isCurrentTablet ? 70 : 60} color="#CCC" />
      </View>
      <Text style={currentStyles.emptyTitle}>No Recent Orders</Text>
      <Text style={currentStyles.emptySubtitle}>
        Your most recent order will appear here after you make a purchase
      </Text>
      <TouchableOpacity 
        style={currentStyles.shopNowButton}
        onPress={() => navigation.navigate('BottomTabs', { screen: 'Browse' })}
        activeOpacity={0.8}
      >
        <Icon name="basket-outline" size={20} color="#FFFFFF" />
        <Text style={currentStyles.shopNowButtonText}>Start Shopping</Text>
      </TouchableOpacity>
    </View>
  );

  // Loading state (only shown on first load with no cache)
  if (isLoading && !latestOrder) {
    return (
      <SafeAreaView style={currentStyles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#F5F5F5" />
        <View style={currentStyles.loadingContainer}>
          <ActivityIndicator size="large" color="#000" />
          <Text style={currentStyles.loadingText}>Loading your recent order...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={currentStyles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F5F5" />
      
      <ScrollView 
        style={currentStyles.scrollView}
        contentContainerStyle={currentStyles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            colors={['#000']}
            tintColor="#000"
          />
        }
      >
        {/* Header */}
        <View style={currentStyles.headerContainer}>
          {latestOrder && (
            <TouchableOpacity onPress={navigateToAllOrders} activeOpacity={0.7}>
              <Text style={currentStyles.viewAllText}>View All Orders →</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Content */}
        {latestOrder ? renderOrderCard() : renderEmptyState()}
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
    marginTop: -40,
    backgroundColor: '#F5F5F5',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 5,
    paddingBottom: 16,
    flexGrow: 1,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginBottom: 10,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1A1A1A',
    fontFamily: font.bold,
  },
  viewAllText: {
    fontSize: 14,
    color: '#666',
    fontFamily: font.medium,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 14,
    color: '#666',
    fontFamily: font.regular,
  },
  orderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  orderTypeBadgeTop: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
    marginBottom: 12,
  },
  orderTypeBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: font.semibold,
  },
  productRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  imageContainer: {
    width: 100,
    height: 100,
    backgroundColor: '#F0F0F0',
    borderRadius: 12,
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  productImage: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  centerQuantity: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 12,
  },
  quantityText: {
    fontSize: 20,
    fontFamily: font.bold,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  productInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  orderHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  orderNumber: {
    fontSize: 14,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#333333',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  statusText: {
    fontSize: 10,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  productName: {
    fontSize: 14,
    fontFamily: font.medium,
    fontWeight: '500',
    color: '#333333',
    lineHeight: 20,
    marginBottom: 8,
  },
  priceDateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: 20,
    fontFamily: font.bold,
    fontWeight: '700',
    color: '#000000',
  },
  date: {
    fontSize: 12,
    fontFamily: font.regular,
    fontWeight: '400',
    color: '#888888',
  },
  downloadButton: {
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  downloadButtonText: {
    fontSize: 16,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#000000',
  },
  secondaryButtonText: {
    fontSize: 16,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#000000',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A1A',
    fontFamily: font.bold,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#888888',
    fontFamily: font.regular,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  shopNowButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#000000',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 30,
    gap: 10,
  },
  shopNowButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
    fontFamily: font.semibold,
  },
});

// ==========================================
// TABLET STYLES
// ==========================================
const tabletStyles = StyleSheet.create({
  ...styles,
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  scrollContent: {
    paddingHorizontal: 40,
    paddingVertical: 30,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1A1A1A',
    fontFamily: font.bold,
  },
  viewAllText: {
    fontSize: 16,
    color: '#666',
    fontFamily: font.medium,
  },
  orderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    marginBottom: 24,
    paddingHorizontal: 24,
    paddingVertical: 24,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 4,
    maxWidth: 600,
    alignSelf: 'center',
    width: '100%',
  },
  imageContainer: {
    width: 120,
    height: 120,
    backgroundColor: '#F0F0F0',
    borderRadius: 16,
    marginRight: 20,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  orderNumber: {
    fontSize: 18,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#333333',
  },
  productName: {
    fontSize: 16,
    fontFamily: font.medium,
    fontWeight: '500',
    color: '#333333',
    lineHeight: 24,
    marginBottom: 10,
  },
  price: {
    fontSize: 24,
    fontFamily: font.bold,
    fontWeight: '700',
    color: '#000000',
  },
  date: {
    fontSize: 14,
    fontFamily: font.regular,
    fontWeight: '400',
    color: '#888888',
  },
  downloadButton: {
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  downloadButtonText: {
    fontSize: 18,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#000000',
  },
  secondaryButtonText: {
    fontSize: 18,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#000000',
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 28,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1A1A1A',
    fontFamily: font.bold,
    marginBottom: 10,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#888888',
    fontFamily: font.regular,
    textAlign: 'center',
    lineHeight: 26,
    marginBottom: 36,
  },
});

export default Recent;
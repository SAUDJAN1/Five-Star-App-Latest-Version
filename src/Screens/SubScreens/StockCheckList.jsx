// StockCheckList.jsx - Professional Design with Custom Colors
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  FlatList,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getUserOrders, getProductById } from '../../api/OrderService';
import { useCart } from '../../Context/CartContext';
import { IMAGES_URL } from '../../constant/constant';
import { font } from '../../Assets/fonts';
import { GetNewArrivalProducts } from '../../api/GetNewArrival_Products';

const { width: screenWidth } = Dimensions.get('window');
const isTablet = screenWidth >= 768;

// Color Scheme - Light Green for Collection, Light Blue for Delivery
const COLORS = {
  delivery: {
    primary: '#000',      // Blue
    light: '#DBEAFE',        // Light blue background
    dark: '#000',         // Dark blue for text
    gradient: ['#3B82F6', '#1D4ED8'],
  },
  collection: {
    primary: '#000',      // Green
    light: '#DCFCE7',        // Light green background
    dark: '#000',         // Dark green for text
    gradient: ['#000', '#000'],
  },
};

const StockCheckList = ({ navigation, route }) => {
  const { orders: initialOrders, userID: passedUserID } = route.params || {};
  
  const [orders, setOrders] = useState(initialOrders || []);
  const [isLoading, setIsLoading] = useState(!initialOrders);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [userID, setUserID] = useState(passedUserID);
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [addingToCartId, setAddingToCartId] = useState(null);

  const { addToCart, clearCart } = useCart();

  useEffect(() => {
    const loadUserID = async () => {
      if (!userID) {
        try {
          const userData = await AsyncStorage.getItem('userData');
          if (userData) {
            const user = JSON.parse(userData);
            const id = user.userProfileId || user.UserID || user.userId;
            setUserID(id);
            
            if (!initialOrders || initialOrders.length === 0) {
              fetchOrders(id);
            }
          }
        } catch (error) {
          console.error('Error loading user ID:', error);
        }
      }
    };
    loadUserID();
  }, []);

  const fetchOrders = async (id) => {
    const uid = id || userID;
    if (!uid) return;

    try {
      setIsLoading(true);
      const allOrders = await getUserOrders(uid);
      const groupedOrders = groupOrdersByOrderID(allOrders);
      const ordersArray = Object.values(groupedOrders);
      
      ordersArray.sort((a, b) => new Date(b.dateEntered) - new Date(a.dateEntered));
      
      setOrders(ordersArray);
    } catch (error) {
      console.error('Error fetching orders:', error);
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
      });
    });
    
    return grouped;
  };

  const onRefresh = () => {
    setIsRefreshing(true);
    fetchOrders();
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  };

  const toggleExpand = (orderId) => {
    setExpandedOrderId(expandedOrderId === orderId ? null : orderId);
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

  const calculateOrderTotal = (order) => {
    const subtotal = order.items.reduce((sum, item) => sum + parseFloat(item.val || 0), 0);
    const deliveryCharges = parseFloat(order.deliveryCharges || 0);
    const discount = parseFloat(order.discount || 0);
    
    return subtotal + deliveryCharges - discount;
  };

  const fetchProductDetails = async (productID) => {
    try {
      const productData = await getProductById(productID);
      
      if (productData && productData.length > 0) {
        const product = productData[0];
        
        let imageUrl = null;
        if (product.prodImages && product.prodImages.length > 0) {
          const imageName = product.prodImages[0].imageName;
          if (imageName && imageName !== 'default.webp') {
            imageUrl = `${IMAGES_URL}${imageName}`;
          }
        }
        
        const packSize = product.Unit || product.unit || product.packSize || product.PackSize || product.size || null;
        
        return { imageUrl, packSize };
      }
      return { imageUrl: null, packSize: null };
    } catch (error) {
      console.log(`⚠️ Could not fetch details for product ${productID}:`, error.message);
      return { imageUrl: null, packSize: null };
    }
  };

  const handleAddToCart = async (order) => {
    try {
      setAddingToCartId(order.orderID);

      if (clearCart) {
        await clearCart();
      }

      console.log('📷 Fetching product details for', order.items.length, 'products...');
      
      const detailsPromises = order.items.map(item => 
        fetchProductDetails(item.productID)
      );
      
      const detailsResults = await Promise.all(detailsPromises);
      
      const productDetails = {};
      order.items.forEach((item, index) => {
        productDetails[item.productID] = detailsResults[index];
      });

      for (const item of order.items) {
        const priceValue = parseFloat(item.unitPrice) || 0;
        const priceString = priceValue.toFixed(2);
        const quantity = parseInt(item.orderQty) || 1;

        const details = productDetails[item.productID] || {};
        const imageUrl = details.imageUrl;
        const packSize = details.packSize;
        
        const imageValue = imageUrl ? { uri: imageUrl } : null;

        const cartItem = {
          id: item.productID,
          productID: item.productID,
          name: item.productName,
          productName: item.productName,
          price: priceString,
          unitPrice: priceString,
          offerPrice: "0.00",
          image: imageValue,
          packSize: packSize,
          Unit: packSize,
          subCategoryID: item.subCategoryID || 0,
        };

        if (addToCart) {
          for (let i = 0; i < quantity; i++) {
            await addToCart(cartItem);
          }
        }
      }

      setAddingToCartId(null);
      navigation.navigate('BottomTabs', { screen: 'Cart' });

    } catch (error) {
      console.error('Error adding to cart:', error);
      setAddingToCartId(null);
      Alert.alert('Error', 'Failed to add items to cart: ' + error.message);
    }
  };

  const renderOrderItem = ({ item: order }) => {
    const isExpanded = expandedOrderId === order.orderID;
    const orderColors = getOrderColors(order.orderPointID);
    const orderTypeText = getOrderTypeText(order.orderPointID);
    const orderIcon = getOrderTypeIcon(order.orderPointID);
    const isDelivery = isDeliveryOrder(order.orderPointID);
    const isAddingThis = addingToCartId === order.orderID;
    
    return (
      <View style={styles.orderCard}>
        {/* Colored Left Border */}
        <View style={[styles.cardLeftBorder, { backgroundColor: orderColors.primary }]} />
        
        <View style={styles.cardContent}>
          {/* Order Header */}
          <TouchableOpacity 
            style={styles.orderHeader}
            onPress={() => toggleExpand(order.orderID)}
            activeOpacity={0.7}
          >
            <View style={styles.orderHeaderTop}>
              <View style={styles.orderIdContainer}>
                <View style={styles.orderIdRow}>
                  <Text style={styles.orderIdText}>Order #{order.orderID}</Text>
                </View>
                <Text style={styles.orderDateText}>{formatDate(order.dateEntered)}</Text>
              </View>
              
              <View style={styles.headerActions}>
                {/* Order Type Badge */}
                <View style={[styles.orderTypeBadge, { backgroundColor: orderColors.light }]}>
                  <Icon 
                    name={orderIcon} 
                    size={isTablet ? 16 : 14} 
                    color={orderColors.primary} 
                  />
                  <Text style={[styles.orderTypeText, { color: orderColors.dark }]}>
                    {orderTypeText}
                  </Text>
                </View>

                {/* Cart Button */}
                <TouchableOpacity
                  style={[styles.cartButton, { backgroundColor: orderColors.light }]}
                  onPress={() => handleAddToCart(order)}
                  disabled={isAddingThis}
                  activeOpacity={0.7}
                >
                  {isAddingThis ? (
                    <ActivityIndicator size="small" color={orderColors.primary} />
                  ) : (
                    <Icon name="cart-outline" size={isTablet ? 20 : 18} color={orderColors.primary} />
                  )}
                </TouchableOpacity>

                {/* Expand Icon */}
                <TouchableOpacity 
                  style={styles.expandButton}
                  onPress={() => toggleExpand(order.orderID)}
                >
                  <Icon 
                    name={isExpanded ? 'chevron-up' : 'chevron-down'} 
                    size={isTablet ? 22 : 20} 
                    color="#888" 
                  />
                </TouchableOpacity>
              </View>
            </View>
          </TouchableOpacity>

          {/* Order Summary */}
          <View style={styles.orderSummary}>
            <View style={styles.summaryLeft}>
              <Icon name="cube-outline" size={isTablet ? 18 : 16} color="#888" />
              <Text style={styles.itemsCountText}>
                {order.items.length} {order.items.length === 1 ? 'Item' : 'Items'}
              </Text>
            </View>
            <Text style={styles.orderTotalText}>
              £{calculateOrderTotal(order).toFixed(2)}
            </Text>
          </View>

          {/* Expanded Content */}
          {isExpanded && (
            <View style={styles.expandedContent}>
              {/* Items List */}
              <View style={styles.itemsSection}>
                <Text style={styles.sectionTitle}>Order Items</Text>
                
                {order.items.map((item, index) => (
                  <View 
                    key={`${item.productID}-${index}`} 
                    style={[
                      styles.itemRow,
                      index === order.items.length - 1 && styles.lastItemRow
                    ]}
                  >
                    <View style={styles.itemLeft}>
                      <View style={[styles.itemNumberBadge, { backgroundColor: orderColors.light }]}>
                        <Text style={[styles.itemNumber, { color: orderColors.dark }]}>{index + 1}</Text>
                      </View>
                      <View style={styles.itemDetails}>
                        <Text style={styles.itemName} numberOfLines={2}>
                          {item.productName}
                        </Text>
                        <Text style={styles.itemMeta}>
                          Qty: {item.orderQty} × £{parseFloat(item.unitPrice || 0).toFixed(2)}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.itemTotal}>
                      £{parseFloat(item.val || 0).toFixed(2)}
                    </Text>
                  </View>
                ))}
              </View>

              {/* Totals Section */}
              <View style={styles.totalsCard}>
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Subtotal</Text>
                  <Text style={styles.totalValue}>
                    £{order.items.reduce((sum, item) => sum + parseFloat(item.val || 0), 0).toFixed(2)}
                  </Text>
                </View>
                
                {isDelivery && parseFloat(order.deliveryCharges || 0) > 0 && (
                  <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>Delivery Charges</Text>
                    <Text style={styles.totalValue}>
                      £{parseFloat(order.deliveryCharges).toFixed(2)}
                    </Text>
                  </View>
                )}
                
                {parseFloat(order.discount || 0) > 0 && (
                  <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>Discount</Text>
                    <Text style={[styles.totalValue, styles.discountValue]}>
                      -£{parseFloat(order.discount).toFixed(2)}
                    </Text>
                  </View>
                )}
                
                <View style={styles.grandTotalDivider} />
                
                <View style={styles.grandTotalRow}>
                  <Text style={styles.grandTotalLabel}>Total</Text>
                  <Text style={styles.grandTotalValue}>
                    £{calculateOrderTotal(order).toFixed(2)}
                  </Text>
                </View>
              </View>

              {/* Order Notes */}
              {order.orderNotes && order.orderNotes.trim() !== '' && (
                <View style={styles.notesCard}>
                  <View style={styles.notesHeader}>
                    <Icon name="document-text-outline" size={16} color="#F59E0B" />
                    <Text style={styles.notesTitle}>Order Notes</Text>
                  </View>
                  <Text style={styles.notesText}>{order.orderNotes}</Text>
                </View>
              )}

              {/* Reorder Button */}
              <TouchableOpacity
                style={[
                  styles.reorderButton, 
                  { backgroundColor: orderColors.primary },
                  isAddingThis && styles.reorderButtonLoading
                ]}
                onPress={() => handleAddToCart(order)}
                disabled={isAddingThis}
                activeOpacity={0.8}
              >
                {isAddingThis ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Icon name="refresh" size={isTablet ? 22 : 20} color="#FFFFFF" />
                    <Text style={styles.reorderButtonText}>Reorder All Items</Text>
                    <Icon name="arrow-forward" size={isTablet ? 20 : 18} color="#FFFFFF" />
                  </>
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    );
  };
// Add this function inside the component
const handleStartShopping = async () => {
  try {
    console.log('🚀 Fetching products...');
    const response = await GetNewArrivalProducts();
    console.log('✅ Products fetched:', response?.data?.length);
    
    navigation.navigate('BottomTabs', { 
      screen: 'Browse',
      params: {
        newArrivals: response?.data || [],
      }
    });
  } catch (error) {
    console.error('❌ Error fetching products:', error);
    Alert.alert('Error', 'Failed to load products. Please try again.');
  }
};


// Update the renderEmptyState function
const renderEmptyState = () => (
  <View style={styles.emptyContainer}>
    <View style={styles.emptyIconContainer}>
      <Icon name="receipt-outline" size={isTablet ? 70 : 60} color="#CCC" />
    </View>
    <Text style={styles.emptyTitle}>No Orders Yet</Text>
    <Text style={styles.emptySubtitle}>
      Your order history will appear here once you make a purchase
    </Text>
    <TouchableOpacity 
      style={styles.shopNowButton}
      onPress={handleStartShopping}  // ← Changed this
      activeOpacity={0.8}
    >
      <Icon name="basket-outline" size={20} color="#FFFFFF" />
      <Text style={styles.shopNowButtonText}>Start Shopping</Text>
    </TouchableOpacity>
  </View>
);

  // Stats Header Component
  const renderHeader = () => (
    <View style={styles.statsContainer}>
      <View style={[styles.statCard, { backgroundColor: COLORS.collection.light }]}>
        <Icon name="storefront" size={isTablet ? 24 : 20} color={COLORS.collection.primary} />
        <Text style={[styles.statNumber, { color: COLORS.collection.dark }]}>
          {orders.filter(o => !isDeliveryOrder(o.orderPointID)).length}
        </Text>
        <Text style={styles.statLabel}>Collection</Text>
      </View>
      
      <View style={[styles.statCard, { backgroundColor: COLORS.delivery.light }]}>
        <Icon name="car-sport" size={isTablet ? 24 : 20} color={COLORS.delivery.primary} />
        <Text style={[styles.statNumber, { color: COLORS.delivery.dark }]}>
          {orders.filter(o => isDeliveryOrder(o.orderPointID)).length}
        </Text>
        <Text style={styles.statLabel}>Delivery</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Header */}
      {!isLoading && orders.length > 0 && (
        <View style={styles.headerContainer}>
          <Text style={styles.headerTitle}>Order History</Text>
          <View style={styles.orderCountBadge}>
            <Text style={styles.orderCountText}>{orders.length}</Text>
          </View>
        </View>
      )}

      {/* Loading State */}
      {isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#000" />
          <Text style={styles.loadingText}>Loading your orders...</Text>
        </View>
      )}

      {/* Orders List */}
      {!isLoading && (
        <FlatList
          data={orders}
          renderItem={renderOrderItem}
          keyExtractor={(item) => item.orderID.toString()}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={renderEmptyState}
          ListHeaderComponent={orders.length > 0 ? renderHeader : null}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={onRefresh}
              colors={['#000']}
              tintColor="#000"
            />
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  
  // Header Styles
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  headerTitle: {
    fontSize: isTablet ? 26 : 22,
    fontWeight: '700',
    color: '#1A1A1A',
    fontFamily: font.bold,
  },
  orderCountBadge: {
    backgroundColor: '#000000',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  orderCountText: {
    color: '#FFFFFF',
    fontSize: isTablet ? 14 : 13,
    fontWeight: '700',
    fontFamily: font.semibold,
  },
  
  // Stats Container
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: isTablet ? 28 : 24,
    fontWeight: '700',
    fontFamily: font.bold,
    marginTop: 8,
  },
  statLabel: {
    fontSize: isTablet ? 13 : 12,
    color: '#666',
    fontFamily: font.medium,
    marginTop: 4,
  },
  
  // Loading Styles
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: isTablet ? 16 : 14,
    color: '#666',
    fontFamily: font.regular,
  },
  
  // List Styles
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  
  // Order Card Styles
  orderCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    overflow: 'hidden',
  },
  cardLeftBorder: {
    width: 5,
  },
  cardContent: {
    flex: 1,
  },
  
  // Order Header Styles
  orderHeader: {
    padding: 16,
  },
  orderHeaderTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  orderIdContainer: {
    flex: 1,
  },
  orderIdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  orderIdText: {
    fontSize: isTablet ? 18 : 16,
    fontWeight: '700',
    color: '#1A1A1A',
    fontFamily: font.bold,
  },
  orderDateText: {
    fontSize: isTablet ? 13 : 12,
    color: '#888888',
    fontFamily: font.regular,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  orderTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  orderTypeText: {
    fontSize: isTablet ? 12 : 11,
    fontWeight: '600',
    fontFamily: font.semibold,
  },
  cartButton: {
    width: isTablet ? 42 : 38,
    height: isTablet ? 42 : 38,
    borderRadius: isTablet ? 21 : 19,
    justifyContent: 'center',
    alignItems: 'center',
  },
  expandButton: {
    width: isTablet ? 38 : 34,
    height: isTablet ? 38 : 34,
    borderRadius: isTablet ? 19 : 17,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  // Order Summary Styles
  orderSummary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#FAFAFA',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  summaryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  itemsCountText: {
    fontSize: isTablet ? 14 : 13,
    color: '#666666',
    fontFamily: font.regular,
  },
  orderTotalText: {
    fontSize: isTablet ? 22 : 20,
    fontWeight: '700',
    color: '#1A1A1A',
    fontFamily: font.bold,
  },
  
  // Expanded Content Styles
  expandedContent: {
    padding: 16,
    paddingTop: 0,
  },
  
  // Items Section Styles
  itemsSection: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: isTablet ? 15 : 14,
    fontWeight: '600',
    color: '#1A1A1A',
    fontFamily: font.semibold,
    marginBottom: 12,
    marginTop: 8,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  lastItemRow: {
    borderBottomWidth: 0,
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  itemNumberBadge: {
    width: isTablet ? 30 : 26,
    height: isTablet ? 30 : 26,
    borderRadius: isTablet ? 15 : 13,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemNumber: {
    fontSize: isTablet ? 13 : 12,
    fontWeight: '700',
    fontFamily: font.bold,
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: isTablet ? 15 : 14,
    fontWeight: '500',
    color: '#1A1A1A',
    fontFamily: font.medium,
    marginBottom: 4,
  },
  itemMeta: {
    fontSize: isTablet ? 13 : 12,
    color: '#888888',
    fontFamily: font.regular,
  },
  itemTotal: {
    fontSize: isTablet ? 16 : 15,
    fontWeight: '700',
    color: '#1A1A1A',
    fontFamily: font.bold,
  },
  
  // Totals Card Styles
  totalsCard: {
    backgroundColor: '#FAFAFA',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  totalLabel: {
    fontSize: isTablet ? 14 : 13,
    color: '#666666',
    fontFamily: font.regular,
  },
  totalValue: {
    fontSize: isTablet ? 14 : 13,
    color: '#1A1A1A',
    fontFamily: font.medium,
  },
  discountValue: {
    color: '#22C55E',
  },
  grandTotalDivider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 12,
  },
  grandTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  grandTotalLabel: {
    fontSize: isTablet ? 16 : 15,
    fontWeight: '600',
    color: '#1A1A1A',
    fontFamily: font.semibold,
  },
  grandTotalValue: {
    fontSize: isTablet ? 22 : 20,
    fontWeight: '700',
    color: '#1A1A1A',
    fontFamily: font.bold,
  },
  
  // Notes Card Styles
  notesCard: {
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
  },
  notesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  notesTitle: {
    fontSize: isTablet ? 14 : 13,
    fontWeight: '600',
    color: '#92400E',
    fontFamily: font.semibold,
  },
  notesText: {
    fontSize: isTablet ? 14 : 13,
    color: '#78350F',
    fontFamily: font.regular,
    lineHeight: isTablet ? 22 : 20,
  },
  
  // Reorder Button Styles
  reorderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: isTablet ? 16 : 14,
    borderRadius: 12,
    gap: 10,
  },
  reorderButtonLoading: {
    opacity: 0.7,
  },
  reorderButtonText: {
    color: '#FFFFFF',
    fontSize: isTablet ? 16 : 15,
    fontWeight: '600',
    fontFamily: font.semibold,
  },
  
  // Empty State Styles
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    width: isTablet ? 120 : 100,
    height: isTablet ? 120 : 100,
    borderRadius: isTablet ? 60 : 50,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: isTablet ? 24 : 20,
    fontWeight: '700',
    color: '#1A1A1A',
    fontFamily: font.bold,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: isTablet ? 16 : 14,
    color: '#888888',
    fontFamily: font.regular,
    textAlign: 'center',
    lineHeight: isTablet ? 24 : 22,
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
    fontSize: isTablet ? 16 : 15,
    fontWeight: '600',
    fontFamily: font.semibold,
  },
});

export default StockCheckList;
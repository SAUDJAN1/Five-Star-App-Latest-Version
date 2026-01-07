// Thanks.js
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getOrder, getUserOrders } from '../../api/OrderService';

const { width: screenWidth } = Dimensions.get('window');
const isTablet = screenWidth >= 768;

const Thanks = ({ navigation, route }) => {
  const { orderId, orderType: passedOrderType, totalAmount } = route.params || {};
  
  const [orderDetails, setOrderDetails] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userID, setUserID] = useState(null);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);

  // ✅ Load user ID from cache immediately (faster than API call)
  useEffect(() => {
    const loadUserID = async () => {
      try {
        const userData = await AsyncStorage.getItem('userData');
        if (userData) {
          const user = JSON.parse(userData);
          setUserID(user.userProfileId || user.UserID || user.userId);
        }
      } catch (err) {
        console.error('Error loading user ID:', err);
      }
    };
    loadUserID();
  }, []);

  // ✅ Load order details with timeout
  useEffect(() => {
    if (!orderId) {
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

    const loadOrderDetails = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        console.log('🔍 Fetching order:', orderId);
        const startTime = Date.now();
        
        const details = await getOrder(orderId);
        
        console.log(`✅ Order loaded in ${Date.now() - startTime}ms`);
        setOrderDetails(details);
        
      } catch (err) {
        if (err.name === 'AbortError') {
          setError('Request timed out. Please try again.');
        } else {
          console.error('❌ Failed to load order:', err);
          setError(err.message || 'Failed to load order details');
        }
      } finally {
        setIsLoading(false);
        clearTimeout(timeoutId);
      }
    };

    loadOrderDetails();

    return () => {
      controller.abort();
      clearTimeout(timeoutId);
    };
  }, [orderId]);

  // ✅ Retry function
  const handleRetry = useCallback(async () => {
    if (!orderId) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const details = await getOrder(orderId);
      setOrderDetails(details);
    } catch (err) {
      setError(err.message || 'Failed to load order details');
    } finally {
      setIsLoading(false);
    }
  }, [orderId]);

  // ✅ View all orders - with loading indicator
  const handleViewOrders = useCallback(async () => {
    if (!userID) {
      Alert.alert('Error', 'User not logged in');
      return;
    }

    setIsLoadingOrders(true);

    try {
      console.log('📋 Fetching orders for user:', userID);
      const startTime = Date.now();
      
      const allOrders = await getUserOrders(userID);
      
      console.log(`✅ Orders loaded in ${Date.now() - startTime}ms`);
      
      const groupedOrders = groupOrdersByOrderID(allOrders);
      const ordersArray = Object.values(groupedOrders);
      
      navigation.navigate('Stock', { 
        orders: ordersArray,
        userID: userID,
      });
      
    } catch (err) {
      console.error('❌ Failed to load orders:', err);
      Alert.alert('Error', 'Failed to load your orders. Please try again.');
    } finally {
      setIsLoadingOrders(false);
    }
  }, [userID, navigation]);

  // ✅ Group orders by orderID - Memoized
  const groupOrdersByOrderID = useCallback((orders) => {
    const grouped = {};
    
    for (const order of orders) {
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
      });
    }
    
    return grouped;
  }, []);

  const handleGoHome = useCallback(() => {
    navigation.navigate('BottomTabs', { screen: 'Home' });
  }, [navigation]);

  // ✅ Memoized calculations
  const orderType = useMemo(() => {
    if (orderDetails?.length > 0) {
      return orderDetails[0].orderPointID === 2 ? 'delivery' : 'collection';
    }
    return passedOrderType || 'collection';
  }, [orderDetails, passedOrderType]);

  const isDelivery = orderType === 'delivery';

const totals = useMemo(() => {
  if (!orderDetails?.length) {
    return {
      subtotal: totalAmount || 0,
      deliveryCharges: 0,
      discount: 0,
      total: totalAmount || 0,
    };
  }

  const firstItem = orderDetails[0];
  const subtotal = orderDetails.reduce((sum, item) => sum + parseFloat(item.val || 0), 0);
  const deliveryCharges = parseFloat(firstItem.deliveryCharges || 0);
  const discount = parseFloat(firstItem.discount || 0);
  
  // Calculate total: subtotal + delivery - discount
  const calculatedTotal = subtotal + deliveryCharges - discount;
  
  return {
    subtotal,
    deliveryCharges,
    discount,
    total: calculatedTotal,
  };
}, [orderDetails, totalAmount]);

  const firstItem = orderDetails?.[0];

  // ✅ Memoized customer details
  const customerInfo = useMemo(() => {
    if (!firstItem) return { name: 'N/A', phone: 'Not provided', email: 'Not provided', address: 'N/A', miles: 0 };
    
    const getField = (...fields) => {
      for (const field of fields) {
        if (firstItem[field]?.toString().trim()) return firstItem[field];
      }
      return null;
    };

    const addressParts = [
      getField('HouseNo', 'houseNo'),
      getField('Address', 'address'),
      getField('City', 'city'),
      getField('Postcode', 'postCode', 'postcode'),
    ].filter(Boolean);

    return {
      name: getField('customerName', 'CustomerName') || 'N/A',
      phone: getField('Phone', 'phone', 'telephoneNo') || 'Not provided',
      email: getField('Email', 'email') || 'Not provided',
      address: addressParts.length > 0 ? addressParts.join(', ') : 'N/A',
      miles: getField('miles', 'Miles') || 0,
    };
  }, [firstItem]);

  // ✅ Format date helper
  const formatDate = useCallback((dateString) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F5F5" />
 
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Success Icon */}
        <View style={styles.successIconContainer}>
          <View style={styles.successIconCircle}>
            <Icon name="checkmark" size={isTablet ? 60 : 50} color="#FFFFFF" />
          </View>
        </View>

        {/* Success Message */}
        <Text style={styles.successTitle}>Order Placed Successfully!</Text>
        <Text style={styles.successSubtitle}>
          Thank you for your order. We're preparing it now.
        </Text>

        {/* Order ID */}
        <View style={styles.orderIdContainer}>
          <Text style={styles.orderIdLabel}>Order ID</Text>
          <Text style={styles.orderIdValue}>#{orderId || 'N/A'}</Text>
        </View>

        {/* Order Type Badge */}
        <View style={[
          styles.orderTypeBadge,
          isDelivery ? styles.deliveryBadge : styles.collectionBadge
        ]}>
          <Icon 
            name={isDelivery ? 'bicycle-outline' : 'storefront-outline'} 
            size={isTablet ? 24 : 20} 
            color={isDelivery ? '#2196F3' : '#455625'} 
          />
          <Text style={[
            styles.orderTypeText,
            isDelivery ? styles.deliveryText : styles.collectionText
          ]}>
            {isDelivery ? 'Delivery Order' : 'Collection Order'}
          </Text>
        </View>

        {/* Loading State */}
        {isLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#000" />
            <Text style={styles.loadingText}>Loading order details...</Text>
          </View>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <View style={styles.errorContainer}>
            <Icon name="alert-circle-outline" size={24} color="#DC3545" />
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity onPress={handleRetry} style={styles.retryButton}>
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Order Details */}
        {!isLoading && !error && orderDetails?.length > 0 && (
          <View style={styles.orderDetailsContainer}>
            
            {/* Order Information */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Order Information</Text>
              <View style={styles.infoRow}>
                <Icon name="calendar-outline" size={18} color="#666" />
                <Text style={styles.infoText}>{formatDate(firstItem?.dateEntered)}</Text>
              </View>
              <View style={styles.infoRow}>
                <Icon name="receipt-outline" size={18} color="#666" />
                <Text style={styles.infoText}>Order #{firstItem?.orderID || orderId}</Text>
              </View>
              <View style={styles.infoRow}>
                <Icon name={isDelivery ? 'bicycle-outline' : 'storefront-outline'} size={18} color="#666" />
                <Text style={styles.infoText}>{isDelivery ? 'Delivery' : 'Collection'}</Text>
              </View>
            </View>

            {/* Customer Info */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Customer Details</Text>
              <View style={styles.infoRow}>
                <Icon name="person-outline" size={18} color="#666" />
                <Text style={styles.infoText}>{customerInfo.name}</Text>
              </View>
              <View style={styles.infoRow}>
                <Icon name="call-outline" size={18} color="#666" />
                <Text style={styles.infoText}>{customerInfo.phone}</Text>
              </View>
              <View style={styles.infoRow}>
                <Icon name="mail-outline" size={18} color="#666" />
                <Text style={styles.infoText}>{customerInfo.email}</Text>
              </View>
            </View>

            {/* Delivery Address */}
            {isDelivery && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Delivery Address</Text>
                <View style={styles.infoRow}>
                  <Icon name="location-outline" size={18} color="#666" />
                  <Text style={styles.infoText}>{customerInfo.address}</Text>
                </View>
                {customerInfo.miles > 0 && (
                  <View style={styles.infoRow}>
                    <Icon name="navigate-outline" size={18} color="#666" />
                    <Text style={styles.infoText}>Distance: {customerInfo.miles} miles</Text>
                  </View>
                )}
              </View>
            )}

            {/* Collection Info */}
            {!isDelivery && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Collection Details</Text>
                <View style={styles.infoRow}>
                  <Icon name="storefront-outline" size={18} color="#666" />
                  <Text style={styles.infoText}>Collect from store</Text>
                </View>
                <View style={styles.infoRow}>
                  <Icon name="time-outline" size={18} color="#666" />
                  <Text style={styles.infoText}>Ready for collection soon</Text>
                </View>
              </View>
            )}

            {/* Order Items */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Order Items ({orderDetails.length})</Text>
              {orderDetails.map((item, index) => (
                <View 
                  key={`item-${index}`} 
                  style={[
                    styles.orderItem,
                    index === orderDetails.length - 1 && { borderBottomWidth: 0 }
                  ]}
                >
                  <View style={styles.orderItemLeft}>
                    <Text style={styles.orderItemName}>{item.productName || item.description || 'Unknown'}</Text>
                    <Text style={styles.orderItemQty}>
                      Qty: {item.orderQty} × £{parseFloat(item.unitPrice || 0).toFixed(2)}
                    </Text>
                  </View>
                  <Text style={styles.orderItemPrice}>£{parseFloat(item.val || 0).toFixed(2)}</Text>
                </View>
              ))}
            </View>

            {/* Order Summary */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Order Summary</Text>
              
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Subtotal:</Text>
                <Text style={styles.summaryValue}>£{totals.subtotal.toFixed(2)}</Text>
              </View>
            {isDelivery && (
  <View style={styles.summaryRow}>
    <Text style={styles.summaryLabel}>Delivery Charges:</Text>
    <Text style={styles.summaryValue}>
      {totals.deliveryCharges > 0 ? `£${totals.deliveryCharges.toFixed(2)}` : 'Free'}
    </Text>
  </View>
)}
              
              {totals.discount > 0 && (
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Discount:</Text>
                  <Text style={[styles.summaryValue, styles.discountText]}>
                    -£{totals.discount.toFixed(2)}
                  </Text>
                </View>
              )}
              
              <View style={[styles.summaryRow, styles.totalRow]}>
                <Text style={styles.totalLabel}>Total:</Text>
                <Text style={styles.totalValue}>£{totals.total.toFixed(2)}</Text>
              </View>
            </View>

            {/* Order Notes */}
            {firstItem?.orderNotes?.trim() && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Order Notes</Text>
                <Text style={styles.orderNotes}>{firstItem.orderNotes}</Text>
              </View>
            )}
          </View>
        )}

        {/* Buttons */}
        <View style={styles.buttonsContainer}>
          <TouchableOpacity
            onPress={handleGoHome}
            activeOpacity={0.8}
            style={styles.primaryButtonWrapper}
          >
            <LinearGradient
              colors={['#000', '#000']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.primaryButton}
            >
              <Icon name="home-outline" size={isTablet ? 24 : 20} color="#FFFFFF" />
              <Text style={styles.primaryButtonText}>Continue Shopping</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleViewOrders}
            activeOpacity={0.8}
            style={styles.secondaryButton}
            disabled={isLoadingOrders}
          >
            {isLoadingOrders ? (
              <ActivityIndicator size="small" color="#455625" />
            ) : (
              <>
                <Icon name="receipt-outline" size={isTablet ? 24 : 20} color="#000" />
                <Text style={styles.secondaryButtonText}>View My Orders</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: 30,
    alignItems: 'center',
  },
  successIconContainer: {
    marginBottom: 24,
  },
  successIconCircle: {
    width: isTablet ? 120 : 100,
    height: isTablet ? 120 : 100,
    borderRadius: isTablet ? 60 : 50,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  successTitle: {
    fontSize: isTablet ? 28 : 24,
    fontWeight: '700',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
  },
  successSubtitle: {
    fontSize: isTablet ? 18 : 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  orderIdContainer: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  orderIdLabel: {
    fontSize: isTablet ? 16 : 14,
    color: '#666',
    marginBottom: 4,
  },
  orderIdValue: {
    fontSize: isTablet ? 28 : 24,
    fontWeight: '700',
    color: '#000',
  },
  orderTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginBottom: 24,
    gap: 8,
  },
  collectionBadge: {
    backgroundColor: '#d0eed3ff',
  },
  deliveryBadge: {
    backgroundColor: '#E3F2FD',
  },
  orderTypeText: {
    fontSize: isTablet ? 16 : 14,
    fontWeight: '600',
  },
  collectionText: {
    color: '#000',
  },
  deliveryText: {
    color: '#2196F3',
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
  },
  errorContainer: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 20,
    backgroundColor: '#FFF5F5',
    borderRadius: 12,
    marginBottom: 20,
    width: '100%',
  },
  errorText: {
    marginTop: 8,
    fontSize: 14,
    color: '#DC3545',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 12,
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: '#DC3545',
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFF',
    fontWeight: '600',
  },
  orderDetailsContainer: {
    width: '100%',
    maxWidth: 600,
  },
section: {
  backgroundColor: '#FFF',
  borderRadius: 12,
  padding: 16,
  marginBottom: 16,
  borderWidth: 1,
  borderColor: '#000', // Light green border
},
  sectionTitle: {
    fontSize: isTablet ? 18 : 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  infoText: {
    fontSize: isTablet ? 16 : 14,
    color: '#666',
    flex: 1,
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  orderItemLeft: {
    flex: 1,
  },
  orderItemName: {
    fontSize: isTablet ? 16 : 14,
    fontWeight: '500',
    color: '#333',
  },
  orderItemQty: {
    fontSize: isTablet ? 14 : 12,
    color: '#000',
    marginTop: 2,
  },
  orderItemPrice: {
    fontSize: isTablet ? 16 : 14,
    fontWeight: '600',
    color: '#000',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: isTablet ? 16 : 14,
    color: '#666',
  },
  summaryValue: {
    fontSize: isTablet ? 16 : 14,
    color: '#333',
  },
  discountText: {
    color: '#4CAF50',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingTop: 12,
    marginTop: 8,
  },
  totalLabel: {
    fontSize: isTablet ? 18 : 16,
    fontWeight: '600',
    color: '#333',
  },
  totalValue: {
    fontSize: isTablet ? 20 : 18,
    fontWeight: '700',
    color: '#000',
  },
  orderNotes: {
    fontSize: isTablet ? 16 : 14,
    color: '#666',
    fontStyle: 'italic',
    lineHeight: 22,
  },
  buttonsContainer: {
    width: '100%',
    maxWidth: 400,
    marginTop: 24,
    gap: 12,
  },
  primaryButtonWrapper: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: isTablet ? 18 : 16,
    gap: 10,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: isTablet ? 18 : 16,
    fontWeight: '600',
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: isTablet ? 18 : 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#000',
    backgroundColor: '#FFFFFF',
    gap: 10,
    minHeight: 56,
  },
  secondaryButtonText: {
    color: '#000',
    fontSize: isTablet ? 18 : 16,
    fontWeight: '600',
  },
});

export default Thanks;




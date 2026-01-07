import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  FlatList,
  Dimensions,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { BASE_URL } from '../constant/constant';

const { width: screenWidth } = Dimensions.get('window');
const isTablet = screenWidth >= 768;

const MyOrders = ({ navigation }) => {
  const [orders, setOrders] = useState([]);
  const [groupedOrders, setGroupedOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [userID, setUserID] = useState(0);

  // ✅ Load user ID and fetch orders
  useEffect(() => {
    loadUserAndFetchOrders();
  }, []);

  const loadUserAndFetchOrders = async () => {
    try {
      const userData = await AsyncStorage.getItem('userData');
      if (userData) {
        const user = JSON.parse(userData);
        const userId = user.userProfileId || 0;
        setUserID(userId);
        if (userId > 0) {
          await fetchUserOrders(userId);
        } else {
          setError('Please login to view your orders');
          setLoading(false);
        }
      } else {
        setError('Please login to view your orders');
        setLoading(false);
      }
    } catch (err) {
      console.error('Error loading user:', err);
      setError('Failed to load user data');
      setLoading(false);
    }
  };

  // ✅ Fetch User Orders API
  const fetchUserOrders = async (userId) => {
    try {
      setError('');
      console.log('🚀 Fetching orders for user:', userId);
      
      const response = await axios.get(`${BASE_URL}/Shop/GetUserOrders`, {
        params: { userID: userId },
        timeout: 30000,
      });

      console.log('✅ GetUserOrders Response:', response.data);

      if (response.data && response.data.length > 0) {
        setOrders(response.data);
        // Group orders by orderID
        const grouped = groupOrdersByOrderID(response.data);
        setGroupedOrders(grouped);
      } else {
        setOrders([]);
        setGroupedOrders([]);
      }
    } catch (err) {
      console.error('❌ GetUserOrders Error:', err);
      setError('Failed to load orders. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // ✅ Group orders by orderID (since each product is a separate row)
  const groupOrdersByOrderID = (ordersList) => {
    const grouped = {};
    
    ordersList.forEach(item => {
      if (!grouped[item.orderID]) {
        grouped[item.orderID] = {
          orderID: item.orderID,
          customerID: item.customerID,
          userID: item.userID,
          orderPointID: item.orderPointID,
          dateEntered: item.dateEntered,
          orderNotes: item.orderNotes,
          orderTotal: item.orderTotal,
          deliveryCharges: item.deliveryCharges,
          discount: item.discount,
          onlinePayment: item.onlinePayment,
          customerName: item.customerName,
          phone: item.phone,
          email: item.email,
          houseNo: item.houseNo,
          address: item.address,
          city: item.city,
          postcode: item.postcode,
          miles: item.miles,
          items: [],
        };
      }
      
      grouped[item.orderID].items.push({
        orderLine: item.orderLine,
        productID: item.productID,
        productName: item.productName,
        unitPrice: item.unitPrice,
        orderQty: item.orderQty,
        val: item.val,
      });
    });

    // Convert to array and sort by date (newest first)
    return Object.values(grouped).sort((a, b) => 
      new Date(b.dateEntered) - new Date(a.dateEntered)
    );
  };

  // ✅ Pull to refresh
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    if (userID > 0) {
      fetchUserOrders(userID);
    } else {
      setRefreshing(false);
    }
  }, [userID]);

  // ✅ Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // ✅ Get order type label
  const getOrderTypeLabel = (orderPointID) => {
    return orderPointID === 2 ? 'Delivery' : 'Collection';
  };

  // ✅ Get order type color
  const getOrderTypeColor = (orderPointID) => {
    return orderPointID === 2 ? '#2196F3' : '#4CAF50';
  };

  // ✅ Render Order Item
  const renderOrderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.orderCard}
      onPress={() => navigation.navigate('OrderDetails', { orderID: item.orderID })}
      activeOpacity={0.7}
    >
      {/* Order Header */}
      <View style={styles.orderHeader}>
        <View style={styles.orderIdContainer}>
          <Text style={styles.orderIdLabel}>Order #</Text>
          <Text style={styles.orderIdValue}>{item.orderID}</Text>
        </View>
        <View style={[styles.orderTypeBadge, { backgroundColor: getOrderTypeColor(item.orderPointID) }]}>
          <Text style={styles.orderTypeText}>{getOrderTypeLabel(item.orderPointID)}</Text>
        </View>
      </View>

      {/* Order Date */}
      <View style={styles.orderDateRow}>
        <Icon name="calendar-outline" size={16} color="#666" />
        <Text style={styles.orderDate}>{formatDate(item.dateEntered)}</Text>
      </View>

      {/* Order Items Preview */}
      <View style={styles.itemsPreview}>
        <Text style={styles.itemsLabel}>Items ({item.items.length}):</Text>
        {item.items.slice(0, 3).map((product, index) => (
          <Text key={index} style={styles.itemText} numberOfLines={1}>
            • {product.orderQty}x {product.productName}
          </Text>
        ))}
        {item.items.length > 3 && (
          <Text style={styles.moreItemsText}>+{item.items.length - 3} more items</Text>
        )}
      </View>

      {/* Order Total */}
      <View style={styles.orderFooter}>
        <View style={styles.totalContainer}>
          <Text style={styles.totalLabel}>Total:</Text>
          <Text style={styles.totalAmount}>£{parseFloat(item.orderTotal).toFixed(2)}</Text>
        </View>
        <View style={styles.viewDetailsContainer}>
          <Text style={styles.viewDetailsText}>View Details</Text>
          <Icon name="chevron-forward" size={18} color="#455625" />
        </View>
      </View>

      {/* Delivery Charges (if any) */}
      {item.deliveryCharges > 0 && (
        <View style={styles.deliveryChargesRow}>
          <Icon name="bicycle-outline" size={14} color="#666" />
          <Text style={styles.deliveryChargesText}>
            Includes £{parseFloat(item.deliveryCharges).toFixed(2)} delivery
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );

  // ✅ Empty State
  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Icon name="receipt-outline" size={80} color="#CCC" />
      <Text style={styles.emptyTitle}>No Orders Yet</Text>
      <Text style={styles.emptySubtitle}>Your order history will appear here</Text>
      <TouchableOpacity
        style={styles.shopNowButton}
        onPress={() => navigation.navigate('Home')}
      >
        <Text style={styles.shopNowButtonText}>Start Shopping</Text>
      </TouchableOpacity>
    </View>
  );

  // ✅ Error State
  const renderErrorState = () => (
    <View style={styles.emptyContainer}>
      <Icon name="alert-circle-outline" size={80} color="#DC3545" />
      <Text style={styles.emptyTitle}>Oops!</Text>
      <Text style={styles.emptySubtitle}>{error}</Text>
      <TouchableOpacity
        style={styles.retryButton}
        onPress={() => {
          setLoading(true);
          loadUserAndFetchOrders();
        }}
      >
        <Text style={styles.retryButtonText}>Try Again</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F5F5" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Orders</Text>
        <View style={styles.headerRight} />
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#455625" />
          <Text style={styles.loadingText}>Loading orders...</Text>
        </View>
      ) : error ? (
        renderErrorState()
      ) : groupedOrders.length === 0 ? (
        renderEmptyState()
      ) : (
        <FlatList
          data={groupedOrders}
          keyExtractor={(item) => item.orderID.toString()}
          renderItem={renderOrderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#455625']}
              tintColor="#455625"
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
  header: {
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 20,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    flex: 1,
    textAlign: 'center',
    marginRight: 40,
  },
  headerRight: {
    width: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  listContent: {
    padding: 16,
    paddingBottom: 30,
  },
  orderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  orderIdContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  orderIdLabel: {
    fontSize: 14,
    color: '#666',
    marginRight: 4,
  },
  orderIdValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  orderTypeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  orderTypeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  orderDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 6,
  },
  orderDate: {
    fontSize: 14,
    color: '#666',
  },
  itemsPreview: {
    backgroundColor: '#F9F9F9',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  itemsLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  itemText: {
    fontSize: 13,
    color: '#666',
    marginBottom: 2,
  },
  moreItemsText: {
    fontSize: 13,
    color: '#455625',
    fontWeight: '500',
    marginTop: 4,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#EEE',
  },
  totalContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 16,
    color: '#666',
    marginRight: 6,
  },
  totalAmount: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
  },
  viewDetailsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewDetailsText: {
    fontSize: 14,
    color: '#455625',
    fontWeight: '500',
  },
  deliveryChargesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 6,
  },
  deliveryChargesText: {
    fontSize: 12,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: '#333',
    marginTop: 20,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  shopNowButton: {
    backgroundColor: '#455625',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
  },
  shopNowButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  retryButton: {
    backgroundColor: '#DC3545',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default MyOrders;
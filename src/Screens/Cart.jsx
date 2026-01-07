import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  TextInput,
  StatusBar,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { useCart } from '../Context/CartContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { font } from '../Assets/fonts';
import PlusIcon from '../Assets/Images/PlusIcon.svg';
import Delete from '../Assets/Images/Delete.svg';
import Minusicon from '../Assets/Images/minusicon.svg';

const { width: deviceWidth, height: deviceHeight } = Dimensions.get('window');
const baseWidth = 375;
const baseHeight = 667;
const scaleWidth = deviceWidth / baseWidth;
const scaleHeight = deviceHeight / baseHeight;
const scale = Math.min(scaleWidth, scaleHeight);

const Cart = ({ navigation }) => {
  const { cartItems, totalPrice, incrementItem, decrementItem, removeItem } = useCart();
  const [orderNotes, setOrderNotes] = useState('');
  const [collectionTime, setCollectionTime] = useState('');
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

  const formatTime = date => {
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    const displayMinutes = minutes.toString().padStart(2, '0');
    return `${displayHours}:${displayMinutes}${ampm}`;
  };

  const calculateCollectionTime = () => {
    const now = new Date();
    const startTime = new Date(now.getTime() + 2 * 60 * 60 * 1000);
    const endTime = new Date(startTime.getTime() + 60 * 60 * 1000);
    const startTimeStr = formatTime(startTime);
    const endTimeStr = formatTime(endTime);
    return `${startTimeStr} - ${endTimeStr}`;
  };

  useEffect(() => {
    setCollectionTime(calculateCollectionTime());
    const interval = setInterval(() => {
      setCollectionTime(calculateCollectionTime());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleCheckout = () => {
    navigation.navigate('Checkout', {
      orderNotes: orderNotes,
      collectionTime: collectionTime,
    });
  };

  const getImageSource = (image) => {
    if (!image) return null;
    
    if (typeof image === 'object' && image.uri) {
      return image;
    }
    
    if (typeof image === 'string' && image.startsWith('http')) {
      return { uri: image };
    }
    
    if (typeof image === 'number') {
      return image;
    }
    
    return null;
  };

  const currentStyles = isTablet ? tabletStyles : styles;

  const renderCartItem = (item) => {
    const imageSource = getImageSource(item.image);
    const itemName = item.name || item.productName || 'Unknown Product';
    const itemPrice = parseFloat(item.price || item.unitPrice || 0);
    
    return (
      <View style={currentStyles.cartItem}>
        {imageSource ? (
          <Image 
            source={imageSource} 
            style={currentStyles.productImage}
            resizeMode="contain"
            onError={(e) => console.log('Image load error:', e.nativeEvent.error)}
          />
        ) : (
          <View style={[currentStyles.productImage, currentStyles.imagePlaceholder]}>
            <Icon name="cube-outline" size={isTablet ? 40 : 30} color="#CCC" />
          </View>
        )}
        
        <View style={currentStyles.itemDetails}>
          <Text
            style={currentStyles.itemName}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {itemName.length > 25 ? itemName.substring(0, 24) + '...' : itemName}
          </Text>
          <Text style={currentStyles.packSize}>
            Pack Size: <Text style={{ fontWeight: '700' }}>{item.packSize || item.Unit || '-'}</Text>
          </Text>
          <Text style={currentStyles.itemPrice}>£{itemPrice.toFixed(2)}</Text>
        </View>
        <View style={currentStyles.quantitySection}>
          <View style={currentStyles.quantityControls}>
            {item.quantity > 1 ? (
              <TouchableOpacity
                style={currentStyles.quantityButton}
                onPress={() => decrementItem(item.id)}
              >
                <Minusicon width={isTablet ? 25 : 15} height={isTablet ? 25 : 15} />
              </TouchableOpacity>
            ) : item.quantity === 1 ? (
              <TouchableOpacity
                style={[currentStyles.quantityButton, currentStyles.deleteButton]}
                onPress={() => decrementItem(item.id)}
              >
                <Delete width={isTablet ? 40 : 25} height={isTablet ? 40 : 25} />
              </TouchableOpacity>
            ) : null}

            {item.quantity > 0 && (
              <View style={currentStyles.quantityDisplay}>
                <Text style={currentStyles.quantityText}>{item.quantity}</Text>
              </View>
            )}

            <TouchableOpacity
              style={currentStyles.quantityButton}
              onPress={() => incrementItem(item.id)}
            >
              <PlusIcon width={isTablet ? 25 : 15} height={isTablet ? 25 : 15} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  const filteredItems = cartItems.filter(item => item.quantity > 0);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <SafeAreaView style={currentStyles.container} edges={['top', 'left', 'right']}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <View style={currentStyles.titleContainer}>
          <Text style={currentStyles.headerTitle}>Cart</Text>
        </View>

        <View style={currentStyles.collectionSlot}>
          <TouchableOpacity
            style={currentStyles.timeSlot}
            onPress={() => setCollectionTime(calculateCollectionTime())}
          >
            <Text style={currentStyles.timeSlotText}>Collection Slot</Text>
            <View style={currentStyles.timeContainer}>
              <Text style={currentStyles.timeText}>{collectionTime}</Text>
              <Icon name="chevron-down" size={isTablet ? 20 : 16} color="#666" />
            </View>
          </TouchableOpacity>
        </View>

        <ScrollView 
          style={currentStyles.scrollView} 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={currentStyles.scrollViewContent}
        >
          <View style={currentStyles.cartItemsContainer}>
            {filteredItems.length === 0 ? (
              <View style={currentStyles.emptyCartContainer}>
                <Text style={currentStyles.emptyCartText}>Your cart is empty</Text>
              </View>
            ) : (
              filteredItems.map((item, index) => (
                <React.Fragment key={`${item.id}-${index}`}>{renderCartItem(item)}</React.Fragment>
              ))
            )}
          </View>
        </ScrollView>

        {/* Bottom Section */}
        <View style={currentStyles.bottomSection}>
          <View style={currentStyles.bottomContent}>
            {/* Order Notes */}
            <View style={currentStyles.orderNotesContainer}>
              <TextInput
                style={currentStyles.orderNotesInput}
                placeholder="Order Notes..."
                placeholderTextColor="#999"
                value={orderNotes}
                onChangeText={setOrderNotes}
                multiline
                numberOfLines={3}
              />
            </View>

            {/* Checkout Row */}
            <View style={currentStyles.checkoutRow}>
              <View style={currentStyles.totalSection}>
                <Text style={currentStyles.grandTotalLabel}>Grand Total</Text>
                <Text style={currentStyles.grandTotalAmount}>
                  £{totalPrice < 0 ? '0.00' : totalPrice.toFixed(2)}
                </Text>
              </View>

              <TouchableOpacity
                onPress={handleCheckout}
                activeOpacity={0.8}
                disabled={filteredItems.length === 0}
              >
                <LinearGradient
                  colors={
                    filteredItems.length > 0
                      ? ['#000', '#000']
                      : ['#999999', '#AAAAAA']
                  }
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[
                    currentStyles.checkoutButton,
                    filteredItems.length === 0 && currentStyles.disabledButton,
                  ]}
                >
                  <Text style={currentStyles.checkoutButtonText}>Checkout</Text>
                  <Icon name="chevron-forward" size={isTablet ? 26 : 20} color="#FFFFFF" />
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
};

// ==========================================
// MOBILE STYLES
// ==========================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  titleContainer: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 3,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#333',
  },
  collectionSlot: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 60,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  timeSlot: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeSlotText: {
    fontSize: 14,
    fontWeight: '400',
    fontFamily: font.regular,
    color: '#000',
  },
  timeContainer: {
    flexDirection: 'row',
    backgroundColor: '#D2D2D2',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginLeft: 8,
    alignItems: 'center',
  },
  timeText: {
    fontSize: 14,
    fontWeight: '500',
    fontFamily: font.medium,
    color: '#000',
    paddingRight: 8,
  },
  scrollView: {
    flex: 1,
  },
  scrollViewContent: {
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 20,
  },
  cartItemsContainer: {
    gap: 12,
  },
  emptyCartContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
  },
  emptyCartText: {
    fontSize: 16,
    fontFamily: font.medium,
    color: '#666',
    fontWeight: '500',
  },
  cartItem: {
    width: '100%',
    maxWidth: 400,
    height: 95,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D9D9D9',
    padding: 8,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
  },
  productImage: {
    width: 92,
    height: 73,
    resizeMode: 'contain',
    marginRight: 12,
  },
  imagePlaceholder: {
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  itemDetails: {
    flex: 1,
    paddingRight: 12,
  },
  itemName: {
    fontSize: 16,
    fontFamily: font.medium,
    fontWeight: '500',
    color: 'black',
    marginBottom: 2,
  },
  packSize: {
    fontSize: 12,
    fontWeight: '400',
    fontFamily: font.regular,
    color: 'black',
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 20,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: 'black',
  },
  quantitySection: {
    marginTop: 45,
    alignItems: 'center',
    backgroundColor: '#D9D9D9',
    borderRadius: 4,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityButton: {
    width: 30,
    height: 30,
    borderRadius: 4,
    backgroundColor: 'black',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: '#D9D9D9',
    borderWidth: 1,
    borderColor: '#D9D9D9',
  },
  quantityButtonText: {
    color: '#455625',
    fontSize: 14,
    fontWeight: 'bold',
  },
  quantityDisplay: {
    minWidth: 30,
    height: 20,
    marginHorizontal: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#D9D9D9',
    borderRadius: 3,
  },
  quantityText: {
    fontSize: 18,
    fontFamily: font.medium,
    fontWeight: '500',
    color: 'black',
  },
  bottomSection: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
    marginBottom: 60,
    backgroundColor: '#F5F5F5',
  },
  bottomContent: {
    width: '100%',
  },
  orderNotesContainer: {
    backgroundColor: '#D9D9D9',
    marginBottom: 16,
    borderRadius: 8,
    padding: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  orderNotesInput: {
    fontSize: 14,
    fontWeight: '400',
    fontFamily: font.regular,
    color: '#616161',
    textAlignVertical: 'top',
    minHeight: 60,
    padding: 0,
  },
  checkoutRow: {
    flexDirection: 'column',
  },
  totalSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  grandTotalLabel: {
    fontSize: 16,
    fontFamily: font.medium,
    fontWeight: '500',
    color: 'black',
  },
  grandTotalAmount: {
    fontSize: 20,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: 'black',
  },
  checkoutButton: {
    backgroundColor: '#000',
    marginTop: 5,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  disabledButton: {
    opacity: 0.5,
  },
  checkoutButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontFamily: font.semibold,
    fontWeight: '600',
  },
});

// ==========================================
// TABLET STYLES
// ==========================================
const tabletStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  titleContainer: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 15,
    paddingHorizontal: 40,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 26,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#333',
  },
  collectionSlot: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 80,
    paddingVertical: 22,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  timeSlot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeSlotText: {
    fontSize: 22,
    fontFamily: font.medium,
    color: '#000',
    fontWeight: '500',
  },
  timeContainer: {
    flexDirection: 'row',
    backgroundColor: '#D2D2D2',
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 8,
    marginLeft: 15,
    alignItems: 'center',
  },
  timeText: {
    fontSize: 22,
    fontFamily: font.medium,
    color: '#000',
    paddingRight: 12,
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
  },
  scrollViewContent: {
    paddingHorizontal: 40,
    paddingTop: 20,
    paddingBottom: 20,
    alignItems: 'center',
  },
  cartItemsContainer: {
    gap: 20,
    width: '100%',
    maxWidth: 700,
    alignItems: 'center',
  },
  emptyCartContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyCartText: {
    fontSize: 22,
    fontFamily: font.medium,
    color: '#666',
    fontWeight: '500',
  },
  cartItem: {
    width: '100%',
    maxWidth: 700,
    height: 110,
    borderRadius: 15,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#D9D9D9',
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
  },
  productImage: {
    width: 90,
    height: 80,
    resizeMode: 'contain',
    marginRight: 20,
  },
  imagePlaceholder: {
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  itemDetails: {
    flex: 1,
    paddingRight: 20,
  },
  itemName: {
    fontSize: 18,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  packSize: {
    fontSize: 14,
    fontFamily: font.regular,
    color: '#666',
    marginBottom: 6,
  },
  itemPrice: {
    fontSize: 20,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#333',
  },
  quantitySection: {
    alignItems: 'center',
    backgroundColor: '#D9D9D9',
    borderRadius: 6,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityButton: {
    width: 40,
    height: 40,
    borderRadius: 6,
    backgroundColor: 'black',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: '#D9D9D9',
    borderWidth: 1,
    borderColor: '#D9D9D9',
  },
  quantityDisplay: {
    minWidth: 35,
    height: 26,
    marginHorizontal: 2,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#D9D9D9',
    borderRadius: 4,
  },
  quantityText: {
    fontSize: 18,
    fontFamily: font.medium,
    fontWeight: '500',
    color: 'black',
  },
  // Bottom Section - Centered and compact
  bottomSection: {
    paddingHorizontal: 40,
    paddingTop: 15,
    paddingBottom: 20,
    marginBottom: 80,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
  },
  bottomContent: {
    width: '100%',
    maxWidth: 700,
  },
  orderNotesContainer: {
    backgroundColor: '#D9D9D9',
    marginBottom: 15,
    borderRadius: 10,
    padding: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  orderNotesInput: {
    fontSize: 16,
    fontFamily: font.regular,
    color: '#333',
    textAlignVertical: 'top',
    minHeight: 50,
    padding: 0,
  },
  checkoutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  grandTotalLabel: {
    fontSize: 20,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#333',
    marginRight: 15,
  },
  grandTotalAmount: {
    fontSize: 24,
    fontFamily: font.bold,
    fontWeight: 'bold',
    color: '#333',
  },
  checkoutButton: {
    backgroundColor: '#000',
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.5,
  },
  checkoutButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontFamily: font.semibold,
    fontWeight: '600',
    marginRight: 8,
  },
});

export default Cart;
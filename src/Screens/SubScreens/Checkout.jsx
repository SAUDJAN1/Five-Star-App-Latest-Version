import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  TextInput,
  ScrollView,
  Dimensions,
  Modal,
  Alert,
  ActivityIndicator,
  Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCart } from '../../Context/CartContext';
import PayPalPayment from './PayPalPayment';
import {
  saveOrder,
  checkMilesAvailability,
  getAddressDetails,
  getDeliveryCharges,
} from '../../api/OrderService';

// ✅ Import your SVG icons
import User from '../../Assets/Images/User.svg';
import Envelope from '../../Assets/Images/Envelope.svg';
import Phone from '../../Assets/Images/phone.svg';

const { width: deviceWidth, height: deviceHeight } = Dimensions.get('window');

const Checkout = ({ navigation, route }) => {
  // ✅ Get order notes from Cart screen (if passed)
  const initialOrderNotes = route?.params?.orderNotes || '';
  const initialCollectionTime = route?.params?.collectionTime || '';

  // ✅ Order type: 'collection' or 'delivery'
  const [orderType, setOrderType] = useState('collection');

  // ✅ Post Code Popup state
  const [showPostCodeModal, setShowPostCodeModal] = useState(false);
  const [tempPostCode, setTempPostCode] = useState('');
  const [postCodeError, setPostCodeError] = useState('');
  const [isCheckingPostCode, setIsCheckingPostCode] = useState(false);
  const [deliveryCharges, setDeliveryCharges] = useState(0);

  // ✅ Cart Summary visibility
  const [showCartItems, setShowCartItems] = useState(false);

  // ✅ Collection Time from Cart
  const [collectionTime, setCollectionTime] = useState(initialCollectionTime);

  // ✅ Order Notes - Initialize with value from Cart
  const [orderNotes, setOrderNotes] = useState(initialOrderNotes);

  // ✅ Processing state
  const [isProcessingOrder, setIsProcessingOrder] = useState(false);

  // ✅ Customer details from logged-in user
  const [customerDetails, setCustomerDetails] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    userProfileId: 0,
  });

  // ✅ Delivery address (for delivery option)
  const [deliveryAddress, setDeliveryAddress] = useState({
    houseNo: '',
    address: '',
    city: '',
    county: '',
    postCode: '',
  });

  // ✅ Delivery availability info
  const [deliveryInfo, setDeliveryInfo] = useState({
    isAvailable: false,
    calculatedMiles: 0,
    companyDeliveryMiles: 0,
  });

  // ✅ Payment selection
  const [selectedPayment, setSelectedPayment] = useState('pay_on_collection');

  // ✅ Screen dimensions
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const [loading, setLoading] = useState(true);

  // ✅ PayPal Payment state
  const [showPayPalModal, setShowPayPalModal] = useState(false);
  const [pendingOrderId, setPendingOrderId] = useState(null);
  const [pendingOrderAmount, setPendingOrderAmount] = useState(0);

  const { width: screenWidth, height: screenHeight } = dimensions;
  const isTablet = screenWidth >= 768;
  const isLandscape = screenWidth > screenHeight;

  const { cartItems, totalPrice, clearCart } = useCart();

  // ✅ Helper function to safely get price as number
  const getPrice = (item) => {
    const price = item.unitPrice || item.price || 0;
    return typeof price === 'string' ? parseFloat(price) || 0 : price;
  };

  // ✅ Load logged-in user details
  useEffect(() => {
    const loadUserDetails = async () => {
      try {
        const userData = await AsyncStorage.getItem('userData');
        if (userData) {
          const user = JSON.parse(userData);
          setCustomerDetails({
            firstName: user.userFirstName || '',
            lastName: user.userLastName || '',
            email: user.userEmail || '',
            phoneNumber: user.userPhone || user.phoneNumber || '',
            userProfileId: user.userProfileId || 0,
          });
        }
      } catch (error) {
        console.error('Error loading user details:', error);
      } finally {
        setLoading(false);
      }
    };

    loadUserDetails();
  }, []);

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  // ✅ Payment Options - Updated for PayPal
  const paymentOptions = [
    {
      id: 'pay_on_collection',
      title: orderType === 'delivery' ? 'Pay on Delivery' : 'Pay on Collection',
      icon: 'radio-button-on',
      iconOff: 'radio-button-off',
    },
    {
      id: 'credit_card',
      title: 'Pay with PayPal',
      icon: 'radio-button-on',
      iconOff: 'radio-button-off',
    },
  ];

  const handlePaymentSelection = paymentId => {
    setSelectedPayment(paymentId);
  };

  // ✅ Handle Delivery button click - Show Post Code Popup
  const handleDeliveryClick = () => {
    setTempPostCode('');
    setPostCodeError('');
    setShowPostCodeModal(true);
  };

  // ✅ Handle Post Code Submit
  const handlePostCodeSubmit = async () => {
    if (!tempPostCode.trim()) {
      setPostCodeError('Please enter your post code');
      return;
    }

    setIsCheckingPostCode(true);
    setPostCodeError('');

    try {
      // Step 1: Check Miles
      const milesData = await checkMilesAvailability(tempPostCode.trim());

      const calculatedMiles = milesData.calculatedMiles || milesData.CalculatedMiles || 0;
      const companyDeliveryMiles = milesData.companyDeliveryMiles || 0;

      console.log(`📍 Calculated Miles: ${calculatedMiles}, Company Delivery Miles: ${companyDeliveryMiles}`);

      // Step 2: Check if delivery is available
      if (calculatedMiles > companyDeliveryMiles) {
        setPostCodeError(
          `Sorry, we don't deliver to this area. Your location is ${calculatedMiles.toFixed(1)} miles away. We deliver up to ${companyDeliveryMiles} miles.`
        );
        setIsCheckingPostCode(false);
        return;
      }

      // Step 3: Get Address Details
      const addressData = await getAddressDetails(tempPostCode.trim());
      console.log("GetAddress:", addressData);

      // Step 4: Get Delivery Charges
      let charges = 0;
      try {
        charges = await getDeliveryCharges(tempPostCode.trim(), calculatedMiles, totalPrice);
        console.log('💰 Delivery Charges:', charges);
        setDeliveryCharges(charges);
      } catch (chargeError) {
        console.warn('⚠️ Could not get delivery charges, defaulting to 0:', chargeError);
        setDeliveryCharges(0);
      }

      if (addressData && addressData.length > 0) {
        const address = addressData[0];

        setDeliveryAddress({
          houseNo: '',
          address: address.address || '',
          city: address.city || '',
          county: address.county || '',
          postCode: address.postCode || tempPostCode.trim().toUpperCase(),
        });

        setDeliveryInfo({
          isAvailable: true,
          calculatedMiles: calculatedMiles,
          companyDeliveryMiles: companyDeliveryMiles,
        });

        setOrderType('delivery');
        setShowPostCodeModal(false);

        Alert.alert(
          'Delivery Available! 🚚',
          `Great news! We can deliver to your area.\n\nDistance: ${calculatedMiles.toFixed(1)} miles\nDelivery Charge: £${charges.toFixed(2)}`,
          [{ text: 'OK' }]
        );
      } else {
        setDeliveryAddress({
          houseNo: '',
          address: '',
          city: '',
          county: '',
          postCode: tempPostCode.trim().toUpperCase(),
        });

        setDeliveryInfo({
          isAvailable: true,
          calculatedMiles: calculatedMiles,
          companyDeliveryMiles: companyDeliveryMiles,
        });

        setOrderType('delivery');
        setShowPostCodeModal(false);

        Alert.alert(
          'Delivery Available! 🚚',
          `We can deliver to your area.\n\nDistance: ${calculatedMiles.toFixed(1)} miles\nDelivery Charge: £${charges.toFixed(2)}\n\nPlease enter your address details manually.`,
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('❌ Post code check error:', error);

      let errorMessage = 'Failed to check delivery availability. Please try again.';

      if (error.response) {
        if (error.response.status === 404) {
          errorMessage = 'Post code not found. Please check and try again.';
        } else if (error.response.status === 500) {
          errorMessage = 'Server error. Please try again later.';
        }
      } else if (error.message === 'Network Error') {
        errorMessage = 'Network error. Please check your internet connection.';
      }

      setPostCodeError(errorMessage);
    } finally {
      setIsCheckingPostCode(false);
    }
  };

  // ✅ Handle Post Code Modal Close
  const handlePostCodeModalClose = () => {
    setShowPostCodeModal(false);
    setTempPostCode('');
    setPostCodeError('');
    setIsCheckingPostCode(false);
  };

// ✅ Prepare Order Data for API
const prepareOrderData = () => {
  const orderData = cartItems.map((item, index) => {
    const itemPrice = getPrice(item);
    const itemOfferPrice = parseFloat(item.offerPrice) || 0;
    
    return {
      // Customer Info
      customerID: 0,
      UserID: customerDetails.userProfileId,
      Firstname: customerDetails.firstName,
      Lastname: customerDetails.lastName,
      Email: customerDetails.email,
      Phone: customerDetails.phoneNumber,

      // Address Info
      HouseNo: orderType === 'delivery' ? deliveryAddress.houseNo : '',
      Address: orderType === 'delivery' ? deliveryAddress.address : '',
      City: orderType === 'delivery' ? deliveryAddress.city : '',
      Postcode: orderType === 'delivery' ? deliveryAddress.postCode : '',
      miles: orderType === 'delivery' ? deliveryInfo.calculatedMiles : 0,

      // Order Info
      orderID: 0,
      orderPointID: orderType === 'delivery' ? 101 : 100,
      orderNotes: orderNotes || '',
      deliveryCharges: orderType === 'delivery' ? deliveryCharges : 0,
      discount: 0,
      onlinePayment: selectedPayment === 'credit_card' ? 1 : 0,

      // Product Info
      productID: item.productID || item.id,
      productName: item.productName || item.name,
      subCategoryID: item.subCategoryID || 0,
      unitPrice: itemPrice,
      offerPrice: itemOfferPrice,
      orderQty: item.quantity || 1,
      val: (itemOfferPrice > 0 ? itemOfferPrice : itemPrice) * (item.quantity || 1),
      
      // ✅ Product Image
      productImage: item.image || item.productImage || item.imageUrl || '',
    };
  });

  return orderData;
};

  // ✅ Handle Pay Now
  const handlePayNow = async () => {
    // Validate cart
    if (!cartItems || cartItems.length === 0) {
      Alert.alert('Empty Cart', 'Please add items to your cart before checkout.');
      return;
    }

    // Validate delivery address if delivery is selected
    if (orderType === 'delivery') {
      if (!deliveryAddress.houseNo.trim()) {
        Alert.alert('Missing Information', 'Please enter your house number.');
        return;
      }
      if (!deliveryAddress.postCode.trim()) {
        Alert.alert('Missing Information', 'Please enter your post code.');
        return;
      }
    }

    setIsProcessingOrder(true);

    try {
      // Prepare order data
      const orderData = prepareOrderData();

      console.log('📦 Order Data:', JSON.stringify(orderData, null, 2));

      // Save order to database
      const orderId = await saveOrder(orderData);

      console.log('✅ Order saved successfully! Order ID:', orderId);

      // Calculate total amount
      const totalAmount = orderType === 'delivery' ? totalPrice + deliveryCharges : totalPrice;

      // Check payment method
      if (selectedPayment === 'credit_card') {
        // ✅ Show PayPal modal for online payment
        setPendingOrderId(orderId);
        setPendingOrderAmount(totalAmount);
        setIsProcessingOrder(false);
        setShowPayPalModal(true);
      } else {
        // Cash on Collection/Delivery - Clear cart and go to Thanks
        if (clearCart) {
          await clearCart();
        }

        navigation.replace('Thanks', {
          orderId: orderId,
          orderType: orderType,
          totalAmount: totalAmount,
          paymentMethod: 'Cash',
        });
      }
    } catch (error) {
      console.error('❌ Order save error:', error);

      let errorMessage = 'Failed to place your order. Please try again.';

      if (error.response) {
        console.error('Error Response:', error.response.data);
        if (error.response.status === 401) {
          errorMessage = 'Session expired. Please login again.';
        } else if (error.response.status === 500) {
          errorMessage = 'Server error. Please try again later.';
        }
      } else if (error.message === 'Network Error') {
        errorMessage = 'Network error. Please check your internet connection.';
      }

      Alert.alert('Order Failed', errorMessage);
      setIsProcessingOrder(false);
    }
  };

  // ✅ PayPal Success Handler
  const handlePayPalSuccess = async (paymentData) => {
    console.log('✅ PayPal Payment Success:', paymentData);

    try {
      // Clear cart after successful payment
      if (clearCart) {
        await clearCart();
      }

      // Navigate to Thanks screen
      navigation.replace('Thanks', {
        orderId: pendingOrderId,
        orderType: orderType,
        totalAmount: pendingOrderAmount,
        paymentMethod: 'PayPal',
        transactionID: paymentData.transactionID,
        payerEmail: paymentData.payerEmail,
      });
    } catch (error) {
      console.error('Error after PayPal success:', error);
      // Still navigate even if cart clear fails
      navigation.replace('Thanks', {
        orderId: pendingOrderId,
        orderType: orderType,
        totalAmount: pendingOrderAmount,
        paymentMethod: 'PayPal',
        transactionID: paymentData.transactionID,
      });
    }
  };

  // ✅ PayPal Error Handler
  const handlePayPalError = (error) => {
    console.error('❌ PayPal Payment Error:', error);
    Alert.alert(
      'Payment Failed',
      'Your order has been saved but payment failed. You can pay later or contact support.',
      [
        {
          text: 'View Order',
          onPress: () => {
            navigation.replace('Thanks', {
              orderId: pendingOrderId,
              orderType: orderType,
              totalAmount: pendingOrderAmount,
              paymentPending: true,
            });
          },
        },
        {
          text: 'Try Again',
          onPress: () => setShowPayPalModal(true),
        },
      ]
    );
  };

  // ✅ PayPal Modal Close Handler
  const handlePayPalClose = () => {
    setShowPayPalModal(false);
  };

  const handleGoBack = () => {
    navigation.goBack();
  };

  const updateDeliveryAddress = (field, value) => {
    setDeliveryAddress(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const currentStyles =
    isTablet && isLandscape
      ? landscapeTabletStyles
      : isTablet
        ? tabletStyles
        : styles;

  // ✅ Payment Summary Component (for landscape right side)
  const PaymentSummary = () => (
    <View style={currentStyles.paymentSummaryContainer}>
      <View style={currentStyles.summaryCard}>
        {/* Items Count */}
        <View style={currentStyles.itemsCountRow}>
          <Text style={currentStyles.itemsCountLabel}>Items in Cart:</Text>
          <Text style={currentStyles.itemsCountValue}>{cartItems?.length || 0}</Text>
        </View>

        {/* Subtotal for delivery */}
        {orderType === 'delivery' && deliveryCharges > 0 && (
          <View style={currentStyles.subtotalSection}>
            <View style={currentStyles.subtotalRow}>
              <Text style={currentStyles.subtotalLabel}>Subtotal:</Text>
              <Text style={currentStyles.subtotalAmount}>£{totalPrice.toFixed(2)}</Text>
            </View>
            <View style={currentStyles.subtotalRow}>
              <Text style={currentStyles.subtotalLabel}>Delivery:</Text>
              <Text style={currentStyles.subtotalAmount}>£{deliveryCharges.toFixed(2)}</Text>
            </View>
          </View>
        )}

        <View style={currentStyles.totalSection}>
          <Text style={currentStyles.totalLabel}>Total Amount:</Text>
          <Text style={currentStyles.totalAmount}>
            £{(orderType === 'delivery' ? totalPrice + deliveryCharges : totalPrice).toFixed(2)}
          </Text>
        </View>

        <TouchableOpacity
          onPress={handlePayNow}
          activeOpacity={0.8}
          style={{ borderRadius: isTablet ? 16 : 12 }}
          disabled={isProcessingOrder}
        >
          <LinearGradient
            colors={isProcessingOrder ? ['#999', '#AAA'] : ['#455625', '#97BC51']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={currentStyles.payNowButton}
          >
            {isProcessingOrder ? (
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <ActivityIndicator size="small" color="#FFFFFF" />
                <Text style={[currentStyles.payNowButtonText, { marginLeft: 10 }]}>
                  Processing...
                </Text>
              </View>
            ) : (
              <Text style={currentStyles.payNowButtonText}>Place Order</Text>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );

  // ✅ Order Type Selection Buttons
  const OrderTypeButtons = () => (
    <View style={currentStyles.orderTypeContainer}>
      <TouchableOpacity
        style={[
          currentStyles.orderTypeButton,
          orderType === 'collection' && currentStyles.orderTypeButtonActive,
        ]}
        onPress={() => {
          setOrderType('collection');
          setDeliveryCharges(0);
        }}
        activeOpacity={0.8}
      >
        <Icon
          name="storefront-outline"
          size={isTablet ? 28 : 22}
          color={orderType === 'collection' ? '#FFFFFF' : '#000'}
        />
        <Text
          style={[
            currentStyles.orderTypeButtonText,
            orderType === 'collection' && currentStyles.orderTypeButtonTextActive,
          ]}
        >
          Collection
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          currentStyles.orderTypeButton,
          orderType === 'delivery' && currentStyles.orderTypeButtonActive,
        ]}
        onPress={handleDeliveryClick}
        activeOpacity={0.8}
      >
        <Icon
          name="bicycle-outline"
          size={isTablet ? 28 : 22}
          color={orderType === 'delivery' ? '#FFFFFF' : '#000'}
        />
        <Text
          style={[
            currentStyles.orderTypeButtonText,
            orderType === 'delivery' && currentStyles.orderTypeButtonTextActive,
          ]}
        >
          Delivery
        </Text>
      </TouchableOpacity>
    </View>
  );

  // ✅ Order Summary / Cart Items Section - FIXED with parseFloat
  const OrderSummarySection = () => (
    <View style={cartSummaryStyles.container}>
      {/* Header - Tap to expand/collapse */}
      <TouchableOpacity
        style={cartSummaryStyles.header}
        onPress={() => setShowCartItems(!showCartItems)}
        activeOpacity={0.7}
      >
        <View style={cartSummaryStyles.headerLeft}>
          <Icon name="cart" size={isTablet ? 24 : 20} color="#000" />
          <Text style={cartSummaryStyles.headerTitle}>
            Order Summary ({cartItems?.length || 0} {cartItems?.length === 1 ? 'item' : 'items'})
          </Text>
        </View>
        <View style={cartSummaryStyles.headerRight}>
          <Text style={cartSummaryStyles.headerTotal}>£{totalPrice.toFixed(2)}</Text>
          <Icon
            name={showCartItems ? 'chevron-up' : 'chevron-down'}
            size={isTablet ? 24 : 20}
            color="#666"
          />
        </View>
      </TouchableOpacity>

      {/* Cart Items List - Collapsible */}
      {showCartItems && (
        <View style={cartSummaryStyles.itemsContainer}>
          {cartItems && cartItems.length > 0 ? (
            cartItems.map((item, index) => {
              // ✅ FIX: Use parseFloat to handle both string and number prices
              const itemPrice = getPrice(item);
              const itemQuantity = item.quantity || 1;
              const itemTotal = itemPrice * itemQuantity;
              
              return (
                <View
                  key={item.id || index}
                  style={[
                    cartSummaryStyles.cartItem,
                    index === cartItems.length - 1 && { borderBottomWidth: 0 },
                  ]}
                >
                  {/* Item Image */}
                  {item.image ? (
                    <Image
                      source={
                        typeof item.image === 'string'
                          ? { uri: item.image }
                          : item.image
                      }
                      style={cartSummaryStyles.itemImage}
                      resizeMode="contain"
                    />
                  ) : (
                    <View style={cartSummaryStyles.itemImagePlaceholder}>
                      <Icon name="cube-outline" size={24} color="#000" />
                    </View>
                  )}

                  {/* Item Details */}
                  <View style={cartSummaryStyles.itemDetails}>
                    <Text style={cartSummaryStyles.itemName} numberOfLines={2}>
                      {item.productName || item.name}
                    </Text>
                    <Text style={cartSummaryStyles.itemPrice}>
                      £{itemPrice.toFixed(2)} × {itemQuantity}
                    </Text>
                  </View>

                  {/* Item Total */}
                  <View style={cartSummaryStyles.itemTotalContainer}>
                    <Text style={cartSummaryStyles.itemTotal}>
                      £{itemTotal.toFixed(2)}
                    </Text>
                  </View>
                </View>
              );
            })
          ) : (
            <View style={cartSummaryStyles.emptyCart}>
              <Icon name="cart-outline" size={40} color="#000" />
              <Text style={cartSummaryStyles.emptyCartText}>Your cart is empty</Text>
            </View>
          )}

          {/* Edit Cart Button */}
          <TouchableOpacity
            style={cartSummaryStyles.editCartButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Icon name="pencil" size={isTablet ? 18 : 16} color="#000" />
            <Text style={cartSummaryStyles.editCartText}>Edit Cart</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={currentStyles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F5F5" />

      {/* Post Code Modal */}
      <Modal
        visible={showPostCodeModal}
        transparent={true}
        animationType="fade"
        onRequestClose={handlePostCodeModalClose}
      >
        <View style={modalStyles.overlay}>
          <View style={[modalStyles.container, isTablet && modalStyles.containerTablet]}>
            {/* Close Button */}
            <TouchableOpacity
              style={modalStyles.closeButton}
              onPress={handlePostCodeModalClose}
              disabled={isCheckingPostCode}
            >
              <Icon name="close" size={isTablet ? 28 : 24} color="#666" />
            </TouchableOpacity>

            {/* Icon */}
            <View style={[modalStyles.iconContainer, isTablet && modalStyles.iconContainerTablet]}>
              <Icon name="location" size={isTablet ? 40 : 32} color="#000" />
            </View>

            {/* Title */}
            <Text style={[modalStyles.title, isTablet && modalStyles.titleTablet]}>
              Enter Your Post Code
            </Text>

            {/* Description */}
            <Text style={[modalStyles.description, isTablet && modalStyles.descriptionTablet]}>
              Please enter your post code to check if delivery is available in your area.
            </Text>

            {/* Post Code Input */}
            <View
              style={[
                modalStyles.inputWrapper,
                isTablet && modalStyles.inputWrapperTablet,
                postCodeError ? modalStyles.inputError : null,
              ]}
            >
              <Icon name="mail-outline" size={isTablet ? 24 : 20} color="#666" />
              <TextInput
                style={[modalStyles.input, isTablet && modalStyles.inputTablet]}
                value={tempPostCode}
                onChangeText={text => {
                  setTempPostCode(text.toUpperCase());
                  if (postCodeError) setPostCodeError('');
                }}
                placeholder="e.g. SW1A 1AA"
                placeholderTextColor="#999"
                autoCapitalize="characters"
                autoCorrect={false}
                returnKeyType="done"
                onSubmitEditing={handlePostCodeSubmit}
                editable={!isCheckingPostCode}
              />
            </View>

            {/* Error Message */}
            {postCodeError ? (
              <View style={modalStyles.errorContainer}>
                <Icon name="alert-circle" size={isTablet ? 18 : 14} color="#DC3545" />
                <Text style={[modalStyles.errorText, isTablet && modalStyles.errorTextTablet]}>
                  {postCodeError}
                </Text>
              </View>
            ) : null}

            {/* Submit Button */}
            <TouchableOpacity
              onPress={handlePostCodeSubmit}
              activeOpacity={0.8}
              style={modalStyles.buttonWrapper}
              disabled={isCheckingPostCode}
            >
              <LinearGradient
                colors={isCheckingPostCode ? ['#999', '#AAA'] : ['#000', '#000']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[modalStyles.submitButton, isTablet && modalStyles.submitButtonTablet]}
              >
                {isCheckingPostCode ? (
                  <View style={modalStyles.loadingContainer}>
                    <ActivityIndicator size="small" color="#FFFFFF" />
                    <Text
                      style={[
                        modalStyles.submitButtonText,
                        isTablet && modalStyles.submitButtonTextTablet,
                        { marginLeft: 10 },
                      ]}
                    >
                      Checking...
                    </Text>
                  </View>
                ) : (
                  <Text style={[modalStyles.submitButtonText, isTablet && modalStyles.submitButtonTextTablet]}>
                    Check Availability
                  </Text>
                )}
              </LinearGradient>
            </TouchableOpacity>

            {/* Cancel Button */}
            <TouchableOpacity
              onPress={handlePostCodeModalClose}
              style={[modalStyles.cancelButton, isTablet && modalStyles.cancelButtonTablet]}
              disabled={isCheckingPostCode}
            >
              <Text style={[modalStyles.cancelButtonText, isTablet && modalStyles.cancelButtonTextTablet]}>
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ✅ PayPal Payment Modal */}
      <PayPalPayment
        visible={showPayPalModal}
        onClose={handlePayPalClose}
        orderID={pendingOrderId}
        amount={pendingOrderAmount}
        currency="GBP"
        onSuccess={handlePayPalSuccess}
        onError={handlePayPalError}
      />

      {/* Header */}
      <View style={currentStyles.header}>
        <TouchableOpacity style={currentStyles.backButton} onPress={handleGoBack}>
          <Icon name="arrow-back" size={isTablet ? 28 : 24} color="#000" />
        </TouchableOpacity>
        <Text style={currentStyles.headerTitle}>Checkout</Text>
        <View style={currentStyles.headerRight} />
      </View>

      {isTablet && isLandscape ? (
        // Landscape Layout
        <View style={currentStyles.landscapeContent}>
          <ScrollView
            style={currentStyles.leftScrollView}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={currentStyles.leftScrollContent}
          >
            <OrderTypeButtons />
            <OrderSummarySection />

            {/* Customer Details Section */}
            <View style={currentStyles.customerDetailsSection}>
              <Text style={currentStyles.sectionTitle}>Customer Details</Text>

              {/* First Name */}
              <View style={currentStyles.inputGroup}>
                <View style={currentStyles.disabledInputWrapper}>
                  <User width={isTablet ? 24 : 20} height={isTablet ? 24 : 20} />
                  <TextInput
                    style={currentStyles.disabledInput}
                    value={customerDetails.firstName}
                    placeholder="First Name"
                    placeholderTextColor="#999"
                    editable={false}
                  />
                </View>
              </View>

              {/* Last Name */}
              <View style={currentStyles.inputGroup}>
                <View style={currentStyles.disabledInputWrapper}>
                  <User width={isTablet ? 24 : 20} height={isTablet ? 24 : 20} />
                  <TextInput
                    style={currentStyles.disabledInput}
                    value={customerDetails.lastName}
                    placeholder="Last Name"
                    placeholderTextColor="#999"
                    editable={false}
                  />
                </View>
              </View>

              {/* Email */}
              <View style={currentStyles.inputGroup}>
                <View style={currentStyles.disabledInputWrapper}>
                  <Envelope width={isTablet ? 24 : 20} height={isTablet ? 24 : 20} />
                  <TextInput
                    style={currentStyles.disabledInput}
                    value={customerDetails.email}
                    placeholder="Email Address"
                    placeholderTextColor="#999"
                    editable={false}
                    keyboardType="email-address"
                  />
                </View>
              </View>

              {/* Phone Number */}
              <View style={currentStyles.inputGroup}>
                <View style={currentStyles.disabledInputWrapper}>
                  <Phone width={isTablet ? 24 : 20} height={isTablet ? 24 : 20} />
                  <TextInput
                    style={currentStyles.disabledInput}
                    value={customerDetails.phoneNumber}
                    placeholder="Phone Number"
                    placeholderTextColor="#999"
                    editable={false}
                    keyboardType="phone-pad"
                  />
                </View>
              </View>

              {/* Delivery Address - Only show if delivery */}
              {orderType === 'delivery' && (
                <>
                  <Text style={[currentStyles.sectionTitle, { marginTop: 20 }]}>Delivery Address</Text>

                  {/* Delivery Info Badge */}
                  {deliveryInfo.isAvailable && (
                    <View style={currentStyles.deliveryInfoBadge}>
                      <Icon name="checkmark-circle" size={isTablet ? 20 : 16} color="#000" />
                      <Text style={currentStyles.deliveryInfoText}>
                        Delivery available ({deliveryInfo.calculatedMiles.toFixed(1)} miles) • £{deliveryCharges.toFixed(2)} delivery
                      </Text>
                    </View>
                  )}

                  {/* House No - EDITABLE */}
                  <View style={currentStyles.inputGroup}>
                    <View style={currentStyles.editableInputWrapper}>
                      <Icon name="home-outline" size={isTablet ? 24 : 20} color="#666" />
                      <TextInput
                        style={currentStyles.editableInput}
                        value={deliveryAddress.houseNo}
                        onChangeText={text => updateDeliveryAddress('houseNo', text)}
                        placeholder="House No / Flat No *"
                        placeholderTextColor="#999"
                      />
                    </View>
                  </View>

                  {/* Address - DISABLED */}
                  <View style={currentStyles.inputGroup}>
                    <View style={currentStyles.disabledInputWrapper}>
                      <Icon name="location-outline" size={isTablet ? 24 : 20} color="#999" />
                      <TextInput
                        style={currentStyles.disabledInput}
                        value={deliveryAddress.address}
                        placeholder="Street Address"
                        placeholderTextColor="#999"
                        editable={false}
                      />
                    </View>
                  </View>

                  {/* City - DISABLED */}
                  <View style={currentStyles.inputGroup}>
                    <View style={currentStyles.disabledInputWrapper}>
                      <Icon name="business-outline" size={isTablet ? 24 : 20} color="#999" />
                      <TextInput
                        style={currentStyles.disabledInput}
                        value={deliveryAddress.city}
                        placeholder="City"
                        placeholderTextColor="#999"
                        editable={false}
                      />
                    </View>
                  </View>

                  {/* Post Code - DISABLED */}
                  <View style={currentStyles.inputGroup}>
                    <View style={currentStyles.disabledInputWrapper}>
                      <Icon name="mail-outline" size={isTablet ? 24 : 20} color="#999" />
                      <TextInput
                        style={currentStyles.disabledInput}
                        value={deliveryAddress.postCode}
                        placeholder="Post Code"
                        placeholderTextColor="#999"
                        editable={false}
                      />
                    </View>
                  </View>

                  {/* Change Post Code Link */}
                  <TouchableOpacity onPress={handleDeliveryClick} style={currentStyles.changePostCodeButton}>
                    <Icon name="refresh-outline" size={isTablet ? 18 : 16} color="#455625" />
                    <Text style={currentStyles.changePostCodeText}>Change Post Code</Text>
                  </TouchableOpacity>
                </>
              )}

              {/* Order Notes */}
              <Text style={[currentStyles.sectionTitle, { marginTop: 20 }]}>Order Notes (Optional)</Text>
              <View style={currentStyles.inputGroup}>
                <TextInput
                  style={currentStyles.orderNotesInput}
                  value={orderNotes}
                  onChangeText={setOrderNotes}
                  placeholder="Add any special instructions for your order..."
                  placeholderTextColor="#999"
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />
              </View>
            </View>

            <View style={currentStyles.paymentSection}>
              <Text style={currentStyles.sectionTitle}>Payment Method</Text>
              {paymentOptions.map(option => (
                <TouchableOpacity
                  key={option.id}
                  style={currentStyles.paymentOption}
                  onPress={() => handlePaymentSelection(option.id)}
                  activeOpacity={0.7}
                >
                  <Icon
                    name={selectedPayment === option.id ? option.icon : option.iconOff}
                    size={isTablet ? 30 : 25}
                    color={selectedPayment === option.id ? '#455625' : '#E3E3E3'}
                  />
                  <Text style={currentStyles.paymentOptionText}>{option.title}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={currentStyles.spacer} />
          </ScrollView>

          <PaymentSummary />
        </View>
      ) : (
        // Portrait/Mobile Layout
        <>
          <ScrollView style={currentStyles.scrollView} showsVerticalScrollIndicator={false}>
            <OrderTypeButtons />

            <OrderSummarySection />

            {/* Customer Details Section */}
            <View style={currentStyles.customerDetailsSection}>
              <Text style={currentStyles.sectionTitle}>Customer Details</Text>

              {/* First Name */}
              <View style={currentStyles.inputGroup}>
                <View style={currentStyles.disabledInputWrapper}>
                  <User width={isTablet ? 24 : 20} height={isTablet ? 24 : 20} />
                  <TextInput
                    style={currentStyles.disabledInput}
                    value={customerDetails.firstName}
                    placeholder="First Name"
                    placeholderTextColor="#999"
                    editable={false}
                  />
                </View>
              </View>

              {/* Last Name */}
              <View style={currentStyles.inputGroup}>
                <View style={currentStyles.disabledInputWrapper}>
                  <User width={isTablet ? 24 : 20} height={isTablet ? 24 : 20} />
                  <TextInput
                    style={currentStyles.disabledInput}
                    value={customerDetails.lastName}
                    placeholder="Last Name"
                    placeholderTextColor="#999"
                    editable={false}
                  />
                </View>
              </View>

              {/* Email */}
              <View style={currentStyles.inputGroup}>
                <View style={currentStyles.disabledInputWrapper}>
                  <Envelope width={isTablet ? 24 : 20} height={isTablet ? 24 : 20} />
                  <TextInput
                    style={currentStyles.disabledInput}
                    value={customerDetails.email}
                    placeholder="Email Address"
                    placeholderTextColor="#999"
                    editable={false}
                    keyboardType="email-address"
                  />
                </View>
              </View>

              {/* Phone Number */}
              <View style={currentStyles.inputGroup}>
                <View style={currentStyles.disabledInputWrapper}>
                  <Phone width={isTablet ? 24 : 20} height={isTablet ? 24 : 20} />
                  <TextInput
                    style={currentStyles.disabledInput}
                    value={customerDetails.phoneNumber}
                    placeholder="Phone Number"
                    placeholderTextColor="#999"
                    editable={false}
                    keyboardType="phone-pad"
                  />
                </View>
              </View>

              {/* Delivery Address - Only show if delivery */}
              {orderType === 'delivery' && (
                <>
                  <Text style={[currentStyles.sectionTitle, { marginTop: 20 }]}>Delivery Address</Text>

                  {/* Delivery Info Badge */}
                  {deliveryInfo.isAvailable && (
                    <View style={currentStyles.deliveryInfoBadge}>
                      <Icon name="checkmark-circle" size={isTablet ? 20 : 16} color="#000" />
                      <Text style={currentStyles.deliveryInfoText}>
                        Delivery available ({deliveryInfo.calculatedMiles.toFixed(1)} miles) • £{deliveryCharges.toFixed(2)} delivery
                      </Text>
                    </View>
                  )}

                  {/* House No - EDITABLE */}
                  <View style={currentStyles.inputGroup}>
                    <View style={currentStyles.editableInputWrapper}>
                      <Icon name="home-outline" size={isTablet ? 24 : 20} color="#666" />
                      <TextInput
                        style={currentStyles.editableInput}
                        value={deliveryAddress.houseNo}
                        onChangeText={text => updateDeliveryAddress('houseNo', text)}
                        placeholder="House No / Flat No *"
                        placeholderTextColor="#999"
                      />
                    </View>
                  </View>

                  {/* Address - DISABLED */}
                  <View style={currentStyles.inputGroup}>
                    <View style={currentStyles.disabledInputWrapper}>
                      <Icon name="location-outline" size={isTablet ? 24 : 20} color="#999" />
                      <TextInput
                        style={currentStyles.disabledInput}
                        value={deliveryAddress.address}
                        placeholder="Street Address"
                        placeholderTextColor="#999"
                        editable={false}
                      />
                    </View>
                  </View>

                  {/* City - DISABLED */}
                  <View style={currentStyles.inputGroup}>
                    <View style={currentStyles.disabledInputWrapper}>
                      <Icon name="business-outline" size={isTablet ? 24 : 20} color="#999" />
                      <TextInput
                        style={currentStyles.disabledInput}
                        value={deliveryAddress.city}
                        placeholder="City"
                        placeholderTextColor="#999"
                        editable={false}
                      />
                    </View>
                  </View>

                  {/* Post Code - DISABLED */}
                  <View style={currentStyles.inputGroup}>
                    <View style={currentStyles.disabledInputWrapper}>
                      <Icon name="mail-outline" size={isTablet ? 24 : 20} color="#999" />
                      <TextInput
                        style={currentStyles.disabledInput}
                        value={deliveryAddress.postCode}
                        placeholder="Post Code"
                        placeholderTextColor="#999"
                        editable={false}
                      />
                    </View>
                  </View>

                  {/* Change Post Code Link */}
                  <TouchableOpacity onPress={handleDeliveryClick} style={currentStyles.changePostCodeButton}>
                    <Icon name="refresh-outline" size={isTablet ? 18 : 16} color="#455625" />
                    <Text style={currentStyles.changePostCodeText}>Change Post Code</Text>
                  </TouchableOpacity>
                </>
              )}

              {/* Order Notes */}
              <Text style={[currentStyles.sectionTitle, { marginTop: 20 }]}>Order Notes (Optional)</Text>
              <View style={currentStyles.inputGroup}>
                <TextInput
                  style={currentStyles.orderNotesInput}
                  value={orderNotes}
                  onChangeText={setOrderNotes}
                  placeholder="Add any special instructions for your order..."
                  placeholderTextColor="#999"
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />
              </View>
            </View>

            <View style={currentStyles.paymentSection}>
              <Text style={currentStyles.sectionTitle}>Payment Method</Text>
              {paymentOptions.map(option => (
                <TouchableOpacity
                  key={option.id}
                  style={currentStyles.paymentOption}
                  onPress={() => handlePaymentSelection(option.id)}
                  activeOpacity={0.7}
                >
                  <Icon
                    name={selectedPayment === option.id ? option.icon : option.iconOff}
                    size={isTablet ? 30 : 25}
                    color={selectedPayment === option.id ? '#000' : '#E3E3E3'}
                  />
                  <Text style={currentStyles.paymentOptionText}>{option.title}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={currentStyles.spacer} />
          </ScrollView>

          <View style={currentStyles.bottomSection}>
            {/* Subtotal */}
            {orderType === 'delivery' && deliveryCharges > 0 && (
              <View style={currentStyles.subtotalSection}>
                <View style={currentStyles.subtotalRow}>
                  <Text style={currentStyles.subtotalLabel}>Subtotal:</Text>
                  <Text style={currentStyles.subtotalAmount}>£{totalPrice.toFixed(2)}</Text>
                </View>
                <View style={currentStyles.subtotalRow}>
                  <Text style={currentStyles.subtotalLabel}>Delivery:</Text>
                  <Text style={currentStyles.subtotalAmount}>£{deliveryCharges.toFixed(2)}</Text>
                </View>
              </View>
            )}

            <View style={currentStyles.totalSection}>
              <Text style={currentStyles.totalLabel}>Total Amount:</Text>
              <Text style={currentStyles.totalAmount}>
                £{(orderType === 'delivery' ? totalPrice + deliveryCharges : totalPrice).toFixed(2)}
              </Text>
            </View>

            <TouchableOpacity
              onPress={handlePayNow}
              activeOpacity={0.8}
              style={{ borderRadius: isTablet ? 16 : 12 }}
              disabled={isProcessingOrder}
            >
              <LinearGradient
                colors={isProcessingOrder ? ['#999', '#AAA'] : ['#000000', '#000']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={currentStyles.payNowButton}
              >
                {isProcessingOrder ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <ActivityIndicator size="small" color="#FFFFFF" />
                    <Text style={[currentStyles.payNowButtonText, { marginLeft: 10 }]}>
                      Processing...
                    </Text>
                  </View>
                ) : (
                  <Text style={currentStyles.payNowButtonText}>Place Order</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </>
      )}
    </SafeAreaView>
  );
};

// ==========================================
// MODAL STYLES
// ==========================================
const modalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
  },
  containerTablet: {
    padding: 32,
    maxWidth: 500,
    borderRadius: 24,
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    padding: 4,
    zIndex: 1,
  },
  iconContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 10,
  },
  iconContainerTablet: {
    width: 90,
    height: 90,
    borderRadius: 45,
    marginBottom: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    textAlign: 'center',
    marginBottom: 10,
  },
  titleTablet: {
    fontSize: 26,
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
    paddingHorizontal: 10,
  },
  descriptionTablet: {
    fontSize: 18,
    marginBottom: 28,
    lineHeight: 26,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 54,
    width: '100%',
    gap: 12,
    borderWidth: 1,
    borderColor: '#DDD',
  },
  inputWrapperTablet: {
    height: 64,
    borderRadius: 16,
    paddingHorizontal: 20,
  },
  inputError: {
    borderColor: '#DC3545',
    borderWidth: 1.5,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    letterSpacing: 1,
  },
  inputTablet: {
    fontSize: 20,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 10,
    alignSelf: 'flex-start',
    paddingHorizontal: 4,
  },
  errorText: {
    fontSize: 12,
    color: '#DC3545',
    marginLeft: 6,
    flex: 1,
    lineHeight: 18,
  },
  errorTextTablet: {
    fontSize: 14,
    lineHeight: 20,
  },
  buttonWrapper: {
    width: '100%',
    marginTop: 24,
    borderRadius: 12,
    overflow: 'hidden',
  },
  submitButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonTablet: {
    paddingVertical: 18,
    borderRadius: 16,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  submitButtonTextTablet: {
    fontSize: 20,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    marginTop: 16,
    paddingVertical: 12,
  },
  cancelButtonTablet: {
    marginTop: 20,
    paddingVertical: 14,
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '500',
  },
  cancelButtonTextTablet: {
    fontSize: 18,
  },
});

// ==========================================
// MOBILE STYLES
// ==========================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 20,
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
  scrollView: {
    flex: 1,
  },
  orderTypeContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
  },
  orderTypeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#000',
    backgroundColor: '#FFFFFF',
    gap: 8,
  },
  orderTypeButtonActive: {
    backgroundColor: '#000',
  },
  orderTypeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#455625',
  },
  orderTypeButtonTextActive: {
    color: '#FFFFFF',
  },
  customerDetailsSection: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 20,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 12,
  },
  disabledInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8E8E8',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 50,
    gap: 12,
  },
  disabledInput: {
    flex: 1,
    fontSize: 14,
    color: '#666',
  },
  editableInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 50,
    gap: 12,
    borderWidth: 2,
    borderColor: '#455625',
  },
  editableInput: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  orderNotesInput: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: '#333',
    minHeight: 80,
    borderWidth: 1,
    borderColor: '#DDD',
  },
  deliveryInfoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 16,
    gap: 8,
  },
  deliveryInfoText: {
    fontSize: 13,
    color: '#4CAF50',
    fontWeight: '500',
  },
  changePostCodeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    marginTop: 8,
    gap: 6,
  },
  changePostCodeText: {
    fontSize: 14,
    color: '#000',
    fontWeight: '500',
    textDecorationLine: 'underline',
  },
  paymentSection: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E8E8E8',
  },
  paymentOptionText: {
    fontSize: 16,
    color: 'black',
    marginLeft: 12,
    fontWeight: '600',
  },
  spacer: {
    flex: 1,
    minHeight: 20,
  },
  bottomSection: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    minHeight: 120,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  totalSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  subtotalSection: {
    marginBottom: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  subtotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  subtotalLabel: {
    fontSize: 14,
    fontWeight: '400',
    color: '#666',
  },
  subtotalAmount: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: 'black',
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: '900',
    color: 'black',
  },
  payNowButton: {
    paddingVertical: 7,
    borderRadius: 12,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  payNowButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  itemsCountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  itemsCountLabel: {
    fontSize: 14,
    color: '#666',
  },
  itemsCountValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
});

// ==========================================
// TABLET PORTRAIT STYLES
// ==========================================
const tabletStyles = StyleSheet.create({
  ...styles,
  orderNotesInput: {
    backgroundColor: '#F5F5F5',
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 16,
    fontSize: 18,
    color: '#333',
    minHeight: 100,
    borderWidth: 1,
    borderColor: '#DDD',
  },
});

// ==========================================
// TABLET LANDSCAPE STYLES
// ==========================================
const landscapeTabletStyles = StyleSheet.create({
  ...styles,
  orderNotesInput: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#333',
    minHeight: 80,
    borderWidth: 1,
    borderColor: '#DDD',
  },
});

// ==========================================
// CART SUMMARY STYLES
// ==========================================
const cartSummaryStyles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 0,
    marginBottom: 10,
    borderRadius: 0,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#F8F9F5',
    borderBottomWidth: 1,
    borderBottomColor: '#E8E8E8',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTotal: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
  },
  itemsContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  cartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  itemImage: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
    marginRight: 12,
  },
  itemImagePlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  itemDetails: {
    flex: 1,
    marginRight: 12,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 13,
    color: '#666',
  },
  itemTotalContainer: {
    alignItems: 'flex-end',
  },
  itemTotal: {
    fontSize: 15,
    fontWeight: '700',
    color: '#000',
  },
  emptyCart: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 30,
  },
  emptyCartText: {
    fontSize: 14,
    color: '#999',
    marginTop: 10,
  },
  editCartButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    gap: 6,
  },
  editCartText: {
    fontSize: 14,
    color: '#000',
    fontWeight: '600',
  },
});

export default Checkout;
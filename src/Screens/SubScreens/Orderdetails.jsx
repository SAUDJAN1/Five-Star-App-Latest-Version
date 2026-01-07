import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Image, 
  ScrollView,
  Dimensions,
  ActivityIndicator,
  Alert,
  Modal,
  Share,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { font } from '../../Assets/fonts';
import { useCart } from '../../Context/CartContext';
import { getProductById } from '../../api/OrderService';
import { IMAGES_URL } from '../../constant/constant';

// ✅ Import RNPrint - Install: npm install react-native-print
let RNPrint = null;
try {
  RNPrint = require('react-native-print').default;
} catch (e) {
  console.log('react-native-print not installed');
}

const { width: deviceWidth, height: deviceHeight } = Dimensions.get('window');

const Orderdetails = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const [productImages, setProductImages] = useState({});
  const [isLoadingImages, setIsLoadingImages] = useState(true);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const { width: screenWidth } = dimensions;
  const isTablet = screenWidth >= 768;

  const { addToCart, clearCart } = useCart();

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);
  
  // Get the order data passed from Recent screen
  const { orderData } = route.params || {};

  // ✅ Get pre-loaded images from Recent screen (if available)
  const preloadedImages = orderData?.preloadedImages || {};

  // Fallback data in case no data is passed
  const defaultOrderData = {
    orderNumber: '#UF1023',
    statusLabel: 'Completed',
    statusColor: '#648F00',
    orderItems: [
      {
        id: 1,
        name: 'Basmati Rice 20kg',
        quantity: 2,
        price: '£54.00',
        unitPrice: '£27.00',
        image: null,
        productID: 1,
      }
    ],
    total: '£54.00',
    orderDateTime: '18th August 2025, 2:15 PM',
    paymentMethod: 'Saved Card (Visa •••• 4567)',
    paymentStatus: 'Paid'
  };

  // Use passed data or fallback
  const order = orderData || defaultOrderData;

  // Fetch product images on mount
  useEffect(() => {
    fetchProductImages();
  }, [order]);

  const fetchProductImages = async () => {
    if (!order.orderItems || order.orderItems.length === 0) {
      setIsLoadingImages(false);
      return;
    }

    // ✅ If we have preloaded images, use them immediately (no API calls!)
    if (Object.keys(preloadedImages).length > 0) {
      console.log('⚡ Using preloaded images from Recent screen');
      setProductImages(preloadedImages);
      setIsLoadingImages(false);
      return;
    }

    setIsLoadingImages(true);
    const images = {};

    try {
      for (const item of order.orderItems) {
        const productID = item.productID || item.id;
        
        // Skip if we already have an image from the passed data
        if (item.image && item.image.uri) {
          images[productID] = item.image.uri;
          continue;
        }

        try {
          const productData = await getProductById(productID);
          
          if (productData && productData.length > 0) {
            const product = productData[0];
            
            if (product.prodImages && product.prodImages.length > 0) {
              const imageName = product.prodImages[0].imageName;
              if (imageName && imageName !== 'default.webp') {
                images[productID] = `${IMAGES_URL}${imageName}`;
              }
            }
          }
        } catch (error) {
          console.log(`⚠️ Could not fetch image for product ${productID}:`, error.message);
        }
      }

      console.log('✅ Fetched product images:', Object.keys(images).length);
      setProductImages(images);
    } catch (error) {
      console.error('❌ Error fetching product images:', error);
    } finally {
      setIsLoadingImages(false);
    }
  };

  // Get image for a product
  const getProductImage = (item) => {
    const productID = item.productID || item.id;
    
    // First check if we fetched an image
    if (productImages[productID]) {
      return { uri: productImages[productID] };
    }
    
    // Then check if item has an image
    if (item.image) {
      if (typeof item.image === 'string') {
        return { uri: item.image };
      }
      if (item.image.uri) {
        return { uri: item.image.uri };
      }
      return item.image;
    }
    
    return null;
  };

  // ✅ Generate Invoice HTML for PDF
  const generateInvoiceHTML = () => {
    const itemsHTML = order.orderItems.map((item, index) => `
      <tr>
        <td style="padding: 12px; border-bottom: 1px solid #eee;">${item.name}</td>
        <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
        <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right;">${item.price}</td>
      </tr>
    `).join('');

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Invoice ${order.orderNumber}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body {
            font-family: 'Helvetica Neue', Arial, sans-serif;
            font-size: 14px;
            color: #333;
            padding: 40px;
            background: #fff;
          }
          .invoice-container { max-width: 600px; margin: 0 auto; }
          .header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 2px solid #000;
          }
          .company-name {
            font-size: 24px;
            font-weight: 700;
            color: #000;
            margin-bottom: 8px;
          }
          .company-address {
            font-size: 12px;
            color: #666;
            line-height: 1.6;
          }
          .invoice-title {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 25px;
          }
          .invoice-label {
            font-size: 28px;
            font-weight: 700;
            color: #000;
          }
          .status-badge {
            display: inline-block;
            padding: 6px 16px;
            border-radius: 20px;
            color: #fff;
            font-size: 12px;
            font-weight: 600;
            background-color: ${order.statusColor || '#648F00'};
          }
          .info-section {
            background: #f9f9f9;
            padding: 20px;
            border-radius: 10px;
            margin-bottom: 25px;
          }
          .info-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 10px;
          }
          .info-row:last-child { margin-bottom: 0; }
          .info-label { font-size: 13px; color: #666; }
          .info-value { font-size: 13px; font-weight: 600; color: #333; }
          .items-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 25px;
          }
          .items-table th {
            background-color: #000;
            color: #fff;
            padding: 12px;
            text-align: left;
            font-size: 12px;
            font-weight: 600;
          }
          .items-table th:nth-child(2) { text-align: center; }
          .items-table th:nth-child(3) { text-align: right; }
          .items-table td { font-size: 13px; color: #333; }
          .totals-section {
            background: #f9f9f9;
            padding: 20px;
            border-radius: 10px;
            margin-bottom: 30px;
          }
          .total-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 10px;
          }
          .total-row:last-child { margin-bottom: 0; }
          .total-label { font-size: 14px; color: #666; }
          .total-value { font-size: 14px; font-weight: 600; color: #333; }
          .grand-total {
            border-top: 2px solid #000;
            padding-top: 15px;
            margin-top: 15px;
          }
          .grand-total .total-label,
          .grand-total .total-value {
            font-size: 18px;
            font-weight: 700;
            color: #000;
          }
          .footer {
            text-align: center;
            padding-top: 20px;
            border-top: 1px solid #eee;
          }
          .footer-text {
            font-size: 14px;
            font-weight: 600;
            color: #333;
          }
          .footer-subtext {
            font-size: 11px;
            color: #999;
            margin-top: 8px;
          }
        </style>
      </head>
      <body>
        <div class="invoice-container">
          <div class="header">
            <div class="company-name">Your Company</div>
            <div class="company-address">
              123 Business Street<br>
              London, UK, SW1A 1AA<br>
              Phone: +44 123 456 7890
            </div>
          </div>

          <div class="invoice-title">
            <span class="invoice-label">INVOICE</span>
            <span class="status-badge">${order.statusLabel}</span>
          </div>

          <div class="info-section">
            <div class="info-row">
              <span class="info-label">Order ID:</span>
              <span class="info-value">${order.orderNumber}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Date:</span>
              <span class="info-value">${order.orderDateTime}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Payment Method:</span>
              <span class="info-value">${order.paymentMethod}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Payment Status:</span>
              <span class="info-value">${order.paymentStatus}</span>
            </div>
          </div>

          <table class="items-table">
            <thead>
              <tr>
                <th>Item</th>
                <th style="text-align: center;">Qty</th>
                <th style="text-align: right;">Price</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHTML}
            </tbody>
          </table>

          <div class="totals-section">
            <div class="total-row">
              <span class="total-label">Subtotal:</span>
              <span class="total-value">${order.total}</span>
            </div>
            <div class="total-row">
              <span class="total-label">Delivery:</span>
              <span class="total-value">£0.00</span>
            </div>
            <div class="total-row grand-total">
              <span class="total-label">Grand Total:</span>
              <span class="total-value">${order.total}</span>
            </div>
          </div>

          <div class="footer">
            <div class="footer-text">Thank you for your order!</div>
            <div class="footer-subtext">
              If you have any questions, please contact us at support@yourcompany.com
            </div>
          </div>
        </div>
      </body>
      </html>
    `;
  };

  // ✅ Generate invoice text for sharing
  const generateInvoiceText = () => {
    let invoiceText = `
═══════════════════════════════
        INVOICE
═══════════════════════════════

Your Company
123 Business Street
London, UK, SW1A 1AA
Phone: +44 123 456 7890

───────────────────────────────

Order ID: ${order.orderNumber}
Date: ${order.orderDateTime}
Status: ${order.statusLabel}

───────────────────────────────
ITEMS
───────────────────────────────
`;

    order.orderItems.forEach((item, index) => {
      invoiceText += `
${index + 1}. ${item.name}
   Qty: ${item.quantity}
   Price: ${item.price}
`;
    });

    invoiceText += `
───────────────────────────────
Subtotal: ${order.total}
Delivery: £0.00
───────────────────────────────
GRAND TOTAL: ${order.total}
───────────────────────────────

Payment Method: ${order.paymentMethod}
Payment Status: ${order.paymentStatus}

═══════════════════════════════
Thank you for your order!
═══════════════════════════════
`;

    return invoiceText;
  };

  // ✅ Handle View Invoice - Shows modal
  const handleViewInvoice = () => {
    setShowInvoiceModal(true);
  };

  // ✅ Handle Download Invoice as PDF
  const handleDownloadInvoice = async () => {
    if (!RNPrint) {
      Alert.alert(
        'Package Required',
        'To download PDF invoices, please install react-native-print:\n\n1. Run: npm install react-native-print\n2. For iOS: cd ios && pod install\n3. Rebuild your app',
        [{ text: 'OK' }]
      );
      return;
    }

    setIsDownloading(true);

    try {
      console.log('📄 Generating PDF invoice...');
      const html = generateInvoiceHTML();

      await RNPrint.print({
        html: html,
        jobName: `Invoice_${order.orderNumber.replace('#', '')}`,
      });

      console.log('✅ Print/Save dialog opened');
    } catch (error) {
      console.error('❌ Error generating PDF:', error);
      if (!error.message?.includes('cancel')) {
        Alert.alert('Error', 'Failed to generate PDF. Please try again.');
      }
    } finally {
      setIsDownloading(false);
    }
  };

  // ✅ Share Invoice as Text
  const handleShareInvoice = async () => {
    try {
      const invoiceText = generateInvoiceText();
      
      await Share.share({
        message: invoiceText,
        title: `Invoice ${order.orderNumber}`,
      });
      
      console.log('✅ Invoice shared successfully');
    } catch (error) {
      console.error('❌ Share error:', error);
      if (!error.message?.includes('cancel')) {
        Alert.alert('Error', 'Failed to share invoice.');
      }
    }
  };

  // ✅ Handle Order Again - Add all items to cart and navigate
  const handleOrderAgain = async () => {
    if (!order.orderItems || order.orderItems.length === 0) {
      Alert.alert('Error', 'No items to add to cart');
      return;
    }

    setIsAddingToCart(true);

    try {
      // Clear cart first
      if (clearCart) {
        await clearCart();
      }

      console.log('🛒 Adding', order.orderItems.length, 'items to cart...');

      // Add each item to cart
      for (const item of order.orderItems) {
        const productID = item.productID || item.id;
        const quantity = parseInt(item.quantity) || 1;
        
        // Get price as number
        let priceValue = 0;
        if (item.unitPrice) {
          priceValue = parseFloat(item.unitPrice.replace('£', '')) || 0;
        } else if (item.price) {
          // If only total price, divide by quantity
          const totalPrice = parseFloat(item.price.replace('£', '')) || 0;
          priceValue = totalPrice / quantity;
        }

        // Get image URL
        const imageUrl = productImages[productID] || 
          (item.image?.uri) || 
          (typeof item.image === 'string' ? item.image : null);

        const cartItem = {
          id: productID,
          productID: productID,
          name: item.name,
          productName: item.name,
          price: priceValue.toFixed(2),
          unitPrice: priceValue.toFixed(2),
          offerPrice: "0.00",
          image: imageUrl ? { uri: imageUrl } : null,
          packSize: item.packSize || item.Unit || null,
          Unit: item.packSize || item.Unit || null,
          subCategoryID: item.subCategoryID || 0,
          categoryName: item.categoryName || '',
          brand: item.brand || '',
        };

        console.log('Adding to cart:', cartItem.name, 'x', quantity);

        // Add item to cart (multiple times for quantity)
        if (addToCart) {
          for (let i = 0; i < quantity; i++) {
            await addToCart(cartItem);
          }
        }
      }

      console.log('✅ All items added to cart!');

      // Navigate to Cart screen
      navigation.navigate('BottomTabs', { screen: 'Cart' });

    } catch (error) {
      console.error('❌ Error adding to cart:', error);
      Alert.alert('Error', 'Failed to add items to cart. Please try again.');
    } finally {
      setIsAddingToCart(false);
    }
  };

  const currentStyles = isTablet ? tabletStyles : styles;

  const renderOrderItem = (item, index) => {
    const productImage = getProductImage(item);
    
    return (
      <View key={item.id || index} style={currentStyles.orderItem}>
        <View style={currentStyles.itemImageContainer}>
          {isLoadingImages ? (
            <View style={currentStyles.imagePlaceholder}>
              <ActivityIndicator size="small" color="#999" />
            </View>
          ) : productImage ? (
            <Image 
              source={productImage}
              style={currentStyles.itemImage}
              resizeMode="cover"
            />
          ) : (
            <View style={currentStyles.imagePlaceholder}>
              <Icon name="cube-outline" size={isTablet ? 30 : 24} color="#CCC" />
            </View>
          )}
        </View>
        <View style={currentStyles.itemDetails}>
          <Text style={currentStyles.itemName}>{item.name}</Text>
          <Text style={currentStyles.itemQuantity}>Quantity: {item.quantity}</Text>
        </View>
        <Text style={currentStyles.itemPrice}>{item.price}</Text>
      </View>
    );
  };

  // ✅ Invoice Preview Modal
  const renderInvoiceModal = () => (
    <Modal
      visible={showInvoiceModal}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowInvoiceModal(false)}
    >
      <View style={modalStyles.overlay}>
        <View style={modalStyles.container}>
          {/* Modal Header */}
          <View style={modalStyles.header}>
            <Text style={modalStyles.headerTitle}>Invoice</Text>
            <TouchableOpacity 
              onPress={() => setShowInvoiceModal(false)}
              style={modalStyles.closeButton}
            >
              <Icon name="close" size={24} color="#333" />
            </TouchableOpacity>
          </View>

          {/* Invoice Content */}
          <ScrollView style={modalStyles.content} showsVerticalScrollIndicator={false}>
            {/* Company Header */}
            <View style={modalStyles.companyHeader}>
              <Text style={modalStyles.companyName}>Your Company</Text>
              <Text style={modalStyles.companyAddress}>
                123 Business Street{'\n'}
                London, UK, SW1A 1AA{'\n'}
                Phone: +44 123 456 7890
              </Text>
            </View>

            {/* Invoice Title */}
            <View style={modalStyles.invoiceTitle}>
              <Text style={modalStyles.invoiceLabel}>INVOICE</Text>
              <View style={[modalStyles.statusBadge, { backgroundColor: order.statusColor }]}>
                <Text style={modalStyles.statusText}>{order.statusLabel}</Text>
              </View>
            </View>

            {/* Order Info */}
            <View style={modalStyles.infoSection}>
              <View style={modalStyles.infoRow}>
                <Text style={modalStyles.infoLabel}>Order ID:</Text>
                <Text style={modalStyles.infoValue}>{order.orderNumber}</Text>
              </View>
              <View style={modalStyles.infoRow}>
                <Text style={modalStyles.infoLabel}>Date:</Text>
                <Text style={modalStyles.infoValue}>{order.orderDateTime}</Text>
              </View>
              <View style={modalStyles.infoRow}>
                <Text style={modalStyles.infoLabel}>Payment:</Text>
                <Text style={modalStyles.infoValue}>{order.paymentMethod}</Text>
              </View>
            </View>

            {/* Items */}
            <View style={modalStyles.itemsSection}>
              <View style={modalStyles.itemsHeader}>
                <Text style={[modalStyles.itemsHeaderText, { flex: 2 }]}>Item</Text>
                <Text style={[modalStyles.itemsHeaderText, { width: 40, textAlign: 'center' }]}>Qty</Text>
                <Text style={[modalStyles.itemsHeaderText, { width: 70, textAlign: 'right' }]}>Price</Text>
              </View>
              
              {order.orderItems.map((item, index) => (
                <View key={index} style={modalStyles.itemRow}>
                  <Text style={[modalStyles.itemText, { flex: 2 }]} numberOfLines={2}>
                    {item.name}
                  </Text>
                  <Text style={[modalStyles.itemText, { width: 40, textAlign: 'center' }]}>
                    {item.quantity}
                  </Text>
                  <Text style={[modalStyles.itemText, { width: 70, textAlign: 'right', fontWeight: '600' }]}>
                    {item.price}
                  </Text>
                </View>
              ))}
            </View>

            {/* Total */}
            <View style={modalStyles.totalSection}>
              <View style={modalStyles.totalRow}>
                <Text style={modalStyles.totalLabel}>Subtotal:</Text>
                <Text style={modalStyles.totalValue}>{order.total}</Text>
              </View>
              <View style={modalStyles.totalRow}>
                <Text style={modalStyles.totalLabel}>Delivery:</Text>
                <Text style={modalStyles.totalValue}>£0.00</Text>
              </View>
              <View style={[modalStyles.totalRow, modalStyles.grandTotalRow]}>
                <Text style={modalStyles.grandTotalLabel}>Grand Total:</Text>
                <Text style={modalStyles.grandTotalValue}>{order.total}</Text>
              </View>
            </View>

            {/* Footer */}
            <View style={modalStyles.footer}>
              <Text style={modalStyles.footerText}>Thank you for your order!</Text>
            </View>
          </ScrollView>

          {/* Action Buttons - Two buttons side by side */}
          <View style={modalStyles.buttonContainer}>
            {/* Download Invoice Button */}
            <TouchableOpacity
              style={[modalStyles.actionButton, modalStyles.downloadButton]}
              onPress={handleDownloadInvoice}
              activeOpacity={0.8}
              disabled={isDownloading}
            >
              {isDownloading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <Icon name="download-outline" size={20} color="#fff" />
                  <Text style={modalStyles.downloadButtonText}>Download</Text>
                </>
              )}
            </TouchableOpacity>

            {/* Share Invoice Button */}
            <TouchableOpacity
              style={[modalStyles.actionButton, modalStyles.shareButton]}
              onPress={handleShareInvoice}
              activeOpacity={0.8}
            >
              <Icon name="share-outline" size={20} color="#000" />
              <Text style={modalStyles.shareButtonText}>Share</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  return (
    <ScrollView style={currentStyles.container}>
      {/* Header */}
      <View style={currentStyles.header}>
        <Text style={currentStyles.orderId}>
          Order ID:{' '}
          <Text style={currentStyles.orderNumber}>{order.orderNumber}</Text>
        </Text>
        <Text></Text>
        <View style={[currentStyles.statusBadge, { backgroundColor: order.statusColor }]}>
          <Text style={currentStyles.statusText}>{order.statusLabel}</Text>
        </View>
      </View>

      {/* Order Items */}
      <View style={currentStyles.itemsContainer}>
        {order.orderItems.map((item, index) => renderOrderItem(item, index))}
      </View>

      {/* Total Section */}
      <View style={currentStyles.totalContainer}>
        <Text style={currentStyles.totalLabel}>Total:</Text>
        <Text style={currentStyles.totalAmount}>{order.total}</Text>
      </View>

      {/* Order Info */}
      <View style={currentStyles.orderInfo}>
        <Text style={currentStyles.infoText}>
          <Text style={currentStyles.labelText}>Order Date: </Text>
          {order.orderDateTime}
        </Text>
        <Text style={currentStyles.infoText}>
          <Text style={currentStyles.labelText}>Payment Method: </Text>
          {order.paymentMethod}
        </Text>
        <Text style={currentStyles.infoText}>
          <Text style={currentStyles.labelText}>Payment Status: </Text>
          {order.paymentStatus}
        </Text>
      </View>

      {/* Action Buttons */}
      <View style={currentStyles.buttonContainer}>
        {order.status !== 'cancelled' && (
          <TouchableOpacity
            onPress={handleViewInvoice}
            style={{ borderRadius: 8 }}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#000', '#000']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={currentStyles.downloadButton}
            >
              <View style={currentStyles.loadingRow}>
                <Icon name="document-text-outline" size={isTablet ? 22 : 18} color="#fff" />
                <Text style={[currentStyles.downloadButtonText, { marginLeft: 8 }]}>
                  View Invoice
                </Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        )}
        
        <TouchableOpacity 
          style={[
            currentStyles.orderAgainButton,
            isAddingToCart && currentStyles.orderAgainButtonDisabled
          ]}
          onPress={handleOrderAgain}
          disabled={isAddingToCart}
          activeOpacity={0.8}
        >
          {isAddingToCart ? (
            <View style={currentStyles.loadingRow}>
              <ActivityIndicator size="small" color="#000" />
              <Text style={[currentStyles.orderAgainButtonText, { marginLeft: 10 }]}>
                Adding to Cart...
              </Text>
            </View>
          ) : (
            <View style={currentStyles.loadingRow}>
              <Icon name="cart-outline" size={isTablet ? 22 : 18} color="#000" />
              <Text style={currentStyles.orderAgainButtonText}>Order Again</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Bottom Spacing */}
      <View style={{ height: 40 }} />

      {/* Invoice Modal */}
      {renderInvoiceModal()}
    </ScrollView>
  );
};

// ==========================================
// MODAL STYLES
// ==========================================
const modalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
    paddingBottom: 30,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#333',
  },
  closeButton: {
    padding: 4,
  },
  content: {
    padding: 20,
  },
  companyHeader: {
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 2,
    borderBottomColor: '#000',
  },
  companyName: {
    fontSize: 22,
    fontFamily: font.bold,
    fontWeight: '700',
    color: '#000',
    marginBottom: 8,
  },
  companyAddress: {
    fontSize: 12,
    fontFamily: font.regular,
    color: '#666',
    textAlign: 'center',
    lineHeight: 18,
  },
  invoiceTitle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  invoiceLabel: {
    fontSize: 24,
    fontFamily: font.bold,
    fontWeight: '700',
    color: '#000',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontFamily: font.medium,
    fontWeight: '500',
  },
  infoSection: {
    backgroundColor: '#f9f9f9',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 13,
    fontFamily: font.medium,
    color: '#666',
  },
  infoValue: {
    fontSize: 13,
    fontFamily: font.semibold,
    color: '#333',
    flex: 1,
    textAlign: 'right',
  },
  itemsSection: {
    marginBottom: 20,
  },
  itemsHeader: {
    flexDirection: 'row',
    backgroundColor: '#000',
    padding: 10,
    borderRadius: 8,
    marginBottom: 8,
  },
  itemsHeaderText: {
    color: '#fff',
    fontSize: 12,
    fontFamily: font.semibold,
    fontWeight: '600',
  },
  itemRow: {
    flexDirection: 'row',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    alignItems: 'center',
  },
  itemText: {
    fontSize: 13,
    fontFamily: font.regular,
    color: '#333',
  },
  totalSection: {
    backgroundColor: '#f9f9f9',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  totalLabel: {
    fontSize: 14,
    fontFamily: font.regular,
    color: '#666',
  },
  totalValue: {
    fontSize: 14,
    fontFamily: font.medium,
    color: '#333',
  },
  grandTotalRow: {
    borderTopWidth: 2,
    borderTopColor: '#000',
    paddingTop: 12,
    marginTop: 8,
    marginBottom: 0,
  },
  grandTotalLabel: {
    fontSize: 16,
    fontFamily: font.bold,
    fontWeight: '700',
    color: '#000',
  },
  grandTotalValue: {
    fontSize: 18,
    fontFamily: font.bold,
    fontWeight: '700',
    color: '#000',
  },
  footer: {
    alignItems: 'center',
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  footerText: {
    fontSize: 14,
    fontFamily: font.medium,
    color: '#666',
  },
  buttonContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 15,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  downloadButton: {
    backgroundColor: '#000',
  },
  downloadButtonText: {
    color: '#fff',
    fontSize: 15,
    fontFamily: font.semibold,
    fontWeight: '600',
  },
  shareButton: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#000',
  },
  shareButtonText: {
    color: '#000',
    fontSize: 15,
    fontFamily: font.semibold,
    fontWeight: '600',
  },
});

// ==========================================
// MOBILE STYLES
// ==========================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingVertical: 8,
  },
  orderId: {
    fontSize: 14,
    fontFamily: font.regular,
    fontWeight: '400',
    color: 'black',
  },
  orderNumber: {
    fontFamily: font.semibold,
    fontSize: 14,
    fontWeight: '600',
    color: 'black',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontFamily: font.medium,
    fontWeight: '500',
  },
  itemsContainer: {
    marginBottom: 3,
  },
  orderItem: {
    backgroundColor: "#FFFFFF",
    marginBottom: 8,
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  itemImageContainer: {
    width: 60,
    height: 60,
    marginRight: 12,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#F5F5F5',
  },
  itemImage: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  itemDetails: {
    flex: 1,
    paddingRight: 8,
  },
  itemName: {
    fontSize: 14,
    fontFamily: font.medium,
    fontWeight: '500',
    color: 'black',
    marginBottom: 4,
  },
  itemQuantity: {
    fontSize: 12,
    fontWeight: '400',
    fontFamily: font.regular,
    color: '#666',
  },
  itemPrice: {
    fontSize: 16,
    fontFamily: font.bold,
    fontWeight: '700',
    color: 'black',
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  totalLabel: {
    fontSize: 18,
    fontFamily: font.medium,
    fontWeight: '500',
    color: 'black',
  },
  totalAmount: {
    fontSize: 22,
    fontFamily: font.bold,
    fontWeight: '700',
    color: 'black',
  },
  orderInfo: {
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  infoText: {
    fontSize: 13,
    fontFamily: font.regular,
    color: '#666',
    marginBottom: 8,
    lineHeight: 18,
  },
  labelText: {
    fontSize: 14,
    fontFamily: font.medium,
    fontWeight: '500',
    color: '#000',
  },
  buttonContainer: {
    gap: 12,
  },
  downloadButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  downloadButtonText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: font.semibold,
    fontWeight: '600',
  },
  orderAgainButton: {
    backgroundColor: '#fff',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#000',
  },
  orderAgainButtonDisabled: {
    opacity: 0.7,
  },
  orderAgainButtonText: {
    color: '#000',
    fontSize: 16,
    fontFamily: font.semibold,
    fontWeight: '600',
    marginLeft: 8,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

// ==========================================
// TABLET STYLES
// ==========================================
const tabletStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
    paddingVertical: 12,
  },
  orderId: {
    fontSize: 20,
    fontFamily: font.medium,
    fontWeight: '500',
    color: 'black',
  },
  orderNumber: {
    fontFamily: font.bold,
    fontSize: 20,
    fontWeight: '700',
    color: 'black',
  },
  statusBadge: {
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderRadius: 14,
  },
  statusText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: font.semibold,
    fontWeight: '600',
  },
  itemsContainer: {
    marginBottom: 20,
  },
  orderItem: {
    backgroundColor: "#FFFFFF",
    marginBottom: 16,
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
  },
  itemImageContainer: {
    width: 80,
    height: 80,
    marginRight: 20,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#F5F5F5',
  },
  itemImage: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  itemDetails: {
    flex: 1,
    paddingRight: 12,
  },
  itemName: {
    fontSize: 20,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  itemQuantity: {
    fontSize: 16,
    fontFamily: font.regular,
    color: '#666',
  },
  itemPrice: {
    fontSize: 24,
    fontFamily: font.bold,
    fontWeight: '700',
    color: 'black',
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
  },
  totalLabel: {
    fontSize: 26,
    fontFamily: font.bold,
    fontWeight: '700',
    color: 'black',
  },
  totalAmount: {
    fontSize: 28,
    fontFamily: font.bold,
    fontWeight: '800',
    color: 'black',
  },
  orderInfo: {
    padding: 24,
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
  },
  infoText: {
    fontSize: 18,
    fontFamily: font.regular,
    color: '#666',
    marginBottom: 12,
    lineHeight: 26,
  },
  labelText: {
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#000',
  },
  buttonContainer: {
    gap: 16,
    maxWidth: 600,
    alignSelf: 'center',
    width: '100%',
  },
  downloadButton: {
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  downloadButtonText: {
    color: '#fff',
    fontSize: 20,
    fontFamily: font.semibold,
    fontWeight: '600',
  },
  orderAgainButton: {
    backgroundColor: '#fff',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#000',
  },
  orderAgainButtonDisabled: {
    opacity: 0.7,
  },
  orderAgainButtonText: {
    color: '#000',
    fontSize: 20,
    fontFamily: font.semibold,
    fontWeight: '600',
    marginLeft: 10,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default Orderdetails;
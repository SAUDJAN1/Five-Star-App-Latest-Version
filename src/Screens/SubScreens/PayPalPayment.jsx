import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  Dimensions,
  SafeAreaView,
  StatusBar,
  BackHandler,
} from 'react-native';
import { WebView } from 'react-native-webview';
import Icon from 'react-native-vector-icons/Ionicons';
import { getPayPalConfig } from '../../api/OrderService';

const { width: screenWidth } = Dimensions.get('window');
const isTablet = screenWidth >= 768;

const PayPalPayment = ({
  visible,
  onClose,
  orderID,
  amount,
  currency = 'GBP',
  onSuccess,
  onError
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [paypalConfig, setPaypalConfig] = useState(null);
  const [paypalUrl, setPaypalUrl] = useState(null);
  const [error, setError] = useState(null);
  const [key, setKey] = useState(0);
  const [canGoBack, setCanGoBack] = useState(false);
  const [showWebView, setShowWebView] = useState(false);
  const [sdkStatus, setSdkStatus] = useState('loading'); // loading, loaded, failed
  const webViewRef = useRef(null);

  useEffect(() => {
    if (visible && orderID && amount) {
      setKey(prev => prev + 1);
      setShowWebView(false);
      setCanGoBack(false);
      setSdkStatus('loading');
      loadPayPalConfig();
    }
  }, [visible, orderID, amount]);

  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      if (visible && canGoBack && webViewRef.current) {
        webViewRef.current.goBack();
        return true;
      }
      return false;
    });
    return () => backHandler.remove();
  }, [visible, canGoBack]);

  const loadPayPalConfig = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const config = await getPayPalConfig();
      console.log('✅ PayPal Config loaded');

      if (config && config.clientID) {
        setPaypalConfig(config);
        createPayPalCheckout(config);
      } else {
        setError('PayPal is not configured. Please contact support.');
        setIsLoading(false);
      }
    } catch (err) {
      console.error('Error loading PayPal config:', err);
      setError('Failed to load PayPal. Please try again.');
      setIsLoading(false);
    }
  };

  const createPayPalCheckout = (config) => {
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>PayPal Checkout</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%;
      height: 100%;
      background: #f5f5f5;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
    .wrapper {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 16px;
    }
    .card {
      width: 100%;
      max-width: 400px;
      background: #fff;
      border-radius: 16px;
      box-shadow: 0 4px 16px rgba(0,0,0,0.1);
      overflow: hidden;
    }
    .header {
      background: linear-gradient(135deg, #455625, #97BC51);
      color: #fff;
      padding: 20px;
      text-align: center;
    }
    .header h1 { font-size: 16px; margin-bottom: 8px; font-weight: 600; }
    .header .amount { font-size: 32px; font-weight: 700; }
    .header .order { font-size: 13px; opacity: 0.9; margin-top: 4px; }
    .content { padding: 20px; }
    .title { font-size: 14px; font-weight: 600; color: #333; text-align: center; margin-bottom: 16px; }
    #paypal-container { min-height: 150px; }
    .loader { 
      display: flex; 
      flex-direction: column; 
      align-items: center; 
      padding: 30px;
    }
    .loader.hide { display: none; }
    .spinner {
      width: 32px; height: 32px;
      border: 3px solid #eee;
      border-top-color: #0070ba;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .loader span { margin-top: 12px; color: #666; font-size: 14px; }
    .status {
      padding: 10px;
      border-radius: 8px;
      text-align: center;
      font-size: 12px;
      margin-bottom: 12px;
    }
    .status.loading { background: #FFF3CD; color: #856404; }
    .status.success { background: #D4EDDA; color: #155724; }
    .status.error { background: #F8D7DA; color: #721C24; }
    .error-box { 
      background: #fee; 
      color: #c00; 
      padding: 12px; 
      border-radius: 8px; 
      text-align: center;
      font-size: 13px;
      margin-top: 12px;
      display: none;
    }
    .error-box.show { display: block; }
    .footer {
      padding: 12px;
      background: #fafafa;
      border-top: 1px solid #eee;
      text-align: center;
      font-size: 11px;
      color: #888;
    }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="card">
      <div class="header">
        <h1>Kingston Foods</h1>
        <div class="amount">£${parseFloat(amount).toFixed(2)}</div>
        <div class="order">Order #${orderID}</div>
      </div>
      <div class="content">
        <div class="title">Select Payment Method</div>
        
        <!-- Status indicator -->
        <div id="sdk-status" class="status loading">⏳ Loading PayPal SDK...</div>
        
        <div id="loader" class="loader">
          <div class="spinner"></div>
          <span>Loading PayPal...</span>
        </div>
        <div id="paypal-container"></div>
        <div id="error-box" class="error-box"></div>
      </div>
      <div class="footer">🔒 Secured by PayPal</div>
    </div>
  </div>

  <script>
    var sdkStatusEl = document.getElementById('sdk-status');
    var loader = document.getElementById('loader');
    var errorBox = document.getElementById('error-box');
    
    function updateStatus(status, message) {
      sdkStatusEl.className = 'status ' + status;
      sdkStatusEl.textContent = message;
      
      // Send to React Native
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          status: 'sdk_status',
          sdkStatus: status,
          message: message
        }));
      }
    }
    
    function showError(msg) {
      loader.classList.add('hide');
      errorBox.textContent = msg;
      errorBox.classList.add('show');
      updateStatus('error', '❌ ' + msg);
    }
    
    function sendMessage(data) {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify(data));
      }
    }
    
    // Try to load PayPal SDK
    var script = document.createElement('script');
    script.src = 'https://www.paypal.com/sdk/js?client-id=${config.clientID}&currency=${currency}&intent=capture&disable-funding=credit,paylater';
    
    script.onload = function() {
      updateStatus('success', '✅ PayPal SDK Loaded Successfully!');
      initPayPal();
    };
    
    script.onerror = function() {
      updateStatus('error', '❌ Failed to load PayPal SDK - Network blocked?');
      showError('PayPal is blocked in your region. Please use VPN.');
      loader.classList.add('hide');
    };
    
    document.head.appendChild(script);
    
    // Set timeout for SDK load
    setTimeout(function() {
      if (typeof paypal === 'undefined') {
        updateStatus('error', '❌ PayPal SDK timeout - Check your network/VPN');
        showError('PayPal SDK failed to load. Please check your internet connection or use VPN.');
        loader.classList.add('hide');
      }
    }, 10000);

    function initPayPal() {
      if (typeof paypal === 'undefined') {
        setTimeout(initPayPal, 100);
        return;
      }

      loader.classList.add('hide');

      paypal.Buttons({
        style: {
          layout: 'vertical',
          color: 'gold',
          shape: 'rect',
          height: 48
        },
        
        onClick: function(data, actions) {
          console.log('PayPal button clicked!');
          updateStatus('loading', '⏳ Opening PayPal...');
          sendMessage({ status: 'button_clicked' });
        },
        
        createOrder: function(data, actions) {
          updateStatus('loading', '⏳ Creating order...');
          loader.classList.remove('hide');
          loader.querySelector('span').textContent = 'Creating order...';
          
          return actions.order.create({
            purchase_units: [{
              description: 'Kingston Foods Order #${orderID}',
              invoice_id: 'KF-${orderID}-' + Date.now(),
              amount: {
                currency_code: '${currency}',
                value: '${parseFloat(amount).toFixed(2)}'
              }
            }],
            application_context: {
              brand_name: 'Kingston Foods',
              shipping_preference: 'NO_SHIPPING',
              user_action: 'PAY_NOW'
            }
          }).then(function(orderId) {
            loader.classList.add('hide');
            updateStatus('success', '✅ Order created, waiting for approval...');
            return orderId;
          });
        },
        
        onApprove: function(data, actions) {
          updateStatus('loading', '⏳ Processing payment...');
          loader.classList.remove('hide');
          loader.querySelector('span').textContent = 'Processing payment...';
          
          return actions.order.capture().then(function(details) {
            console.log('Payment captured:', details);
            
            var payerName = '';
            var payerEmail = '';
            
            if (details.payer) {
              if (details.payer.name) {
                payerName = (details.payer.name.given_name || '') + ' ' + (details.payer.name.surname || '');
              }
              payerEmail = details.payer.email_address || '';
            }
            
            updateStatus('success', '✅ Payment successful!');
            
            sendMessage({
              status: 'success',
              orderID: '${orderID}',
              transactionID: details.id,
              payerName: payerName.trim(),
              payerEmail: payerEmail,
              amount: '${amount}',
              currency: '${currency}'
            });
          }).catch(function(err) {
            console.error('Capture error:', err);
            showError('Payment failed. Please try again.');
            sendMessage({
              status: 'error',
              orderID: '${orderID}',
              error: String(err)
            });
          });
        },
        
        onCancel: function() {
          console.log('Payment cancelled');
          updateStatus('error', '❌ Payment cancelled');
          sendMessage({
            status: 'cancelled',
            orderID: '${orderID}'
          });
        },
        
        onError: function(err) {
          console.error('PayPal error:', err);
          showError('Something went wrong. Please try again.');
          sendMessage({
            status: 'error',
            orderID: '${orderID}',
            error: String(err)
          });
        }
      }).render('#paypal-container').then(function() {
        console.log('PayPal buttons rendered');
        updateStatus('success', '✅ PayPal Ready - Click a button above');
      }).catch(function(err) {
        console.error('Render error:', err);
        showError('Failed to load PayPal buttons.');
      });
    }
  </script>
</body>
</html>
    `;

    setPaypalUrl(html);
    setShowWebView(true);
    setIsLoading(false);
  };

  const handleWebViewMessage = (event) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      console.log('📱 PayPal Message:', data.status, data.message || '');

      // Handle SDK status updates
      if (data.status === 'sdk_status') {
        console.log('🔧 SDK Status:', data.sdkStatus, data.message);
        setSdkStatus(data.sdkStatus);
        return;
      }
      
      // Handle button click
      if (data.status === 'button_clicked') {
        console.log('🖱️ PayPal button was clicked!');
        return;
      }

      switch (data.status) {
        case 'success':
          Alert.alert(
            'Payment Successful! ✅',
            `Payment of £${parseFloat(data.amount).toFixed(2)} completed.`,
            [{
              text: 'Continue',
              onPress: () => {
                onSuccess && onSuccess({
                  orderID: data.orderID,
                  transactionID: data.transactionID,
                  payerName: data.payerName,
                  payerEmail: data.payerEmail,
                  amount: data.amount,
                  currency: data.currency,
                });
                onClose();
              },
            }]
          );
          break;

        case 'cancelled':
          Alert.alert(
            'Payment Cancelled',
            'Your order is saved. You can pay later.',
            [
              { text: 'Close', onPress: onClose },
              { text: 'Try Again', style: 'cancel' },
            ]
          );
          break;

        case 'error':
          console.error('PayPal Error:', data.error);
          onError && onError(data.error);
          Alert.alert(
            'Payment Failed',
            'Something went wrong. Please try again.',
            [
              { text: 'Cancel', onPress: onClose, style: 'cancel' },
              { text: 'Retry', onPress: () => { setKey(k => k + 1); loadPayPalConfig(); } },
            ]
          );
          break;
      }
    } catch (err) {
      console.error('Parse error:', err);
    }
  };

  const handleNavigationStateChange = (navState) => {
    console.log('🧭 URL:', navState.url?.substring(0, 50) + '...');
    setCanGoBack(navState.canGoBack);
  };

  const handleShouldStartLoad = (request) => {
    const { url } = request;
    if (url && !url.startsWith('about:') && !url.startsWith('data:')) {
      console.log('🔗 Loading:', url.substring(0, 60));
    }
    return true;
  };

  const handleClose = () => {
    Alert.alert(
      'Cancel Payment?',
      'Your order is saved but payment will be pending.',
      [
        { text: 'Continue Payment', style: 'cancel' },
        { text: 'Cancel', onPress: onClose, style: 'destructive' },
      ]
    );
  };

  const handleBack = () => {
    if (canGoBack && webViewRef.current) {
      webViewRef.current.goBack();
    } else {
      handleClose();
    }
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={handleBack}
    >
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Icon name={canGoBack ? "arrow-back" : "close"} size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Secure Payment</Text>
          <View style={styles.headerRight}>
            <Icon name="lock-closed" size={18} color="#455625" />
          </View>
        </View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#0070BA" />
            <Text style={styles.loadingText}>Connecting to PayPal...</Text>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <Icon name="alert-circle" size={50} color="#DC3545" />
            <Text style={styles.errorTitle}>Unable to Load PayPal</Text>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={loadPayPalConfig}>
              <Text style={styles.retryButtonText}>Try Again</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelButtonStyle} onPress={onClose}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        ) : showWebView && paypalUrl ? (
          <WebView
            key={key}
            ref={webViewRef}
            source={{ html: paypalUrl }}
            style={styles.webView}
            onMessage={handleWebViewMessage}
            onNavigationStateChange={handleNavigationStateChange}
            onShouldStartLoadWithRequest={handleShouldStartLoad}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            javaScriptCanOpenWindowsAutomatically={true}
            setSupportMultipleWindows={true}
            thirdPartyCookiesEnabled={true}
            sharedCookiesEnabled={true}
            startInLoadingState={true}
            renderLoading={() => (
              <View style={styles.webViewLoading}>
                <ActivityIndicator size="large" color="#0070BA" />
              </View>
            )}
            originWhitelist={['*']}
            mixedContentMode="always"
            allowsInlineMediaPlayback={true}
            mediaPlaybackRequiresUserAction={false}
            allowsBackForwardNavigationGestures={true}
            onOpenWindow={(syntheticEvent) => {
              const { nativeEvent } = syntheticEvent;
              const url = nativeEvent.targetUrl;
              console.log('🪟 Popup URL:', url);
              if (url && webViewRef.current) {
                webViewRef.current.injectJavaScript(`
                  window.location.href = "${url}";
                  true;
                `);
              }
            }}
            onError={(e) => {
              console.error('WebView Error:', e.nativeEvent);
            }}
            onHttpError={(e) => {
              console.error('HTTP Error:', e.nativeEvent.statusCode);
            }}
          />
        ) : null}
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
    backgroundColor: '#FFFFFF',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#333',
  },
  headerRight: {
    width: 40,
    alignItems: 'flex-end',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 15,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#F5F5F5',
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  retryButton: {
    backgroundColor: '#0070BA',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 8,
    marginBottom: 12,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButtonStyle: {
    paddingHorizontal: 32,
    paddingVertical: 14,
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
  },
  webView: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  webViewLoading: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
});

export default PayPalPayment;

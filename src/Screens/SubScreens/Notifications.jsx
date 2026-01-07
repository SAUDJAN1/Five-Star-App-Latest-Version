
// import React, { useState, useEffect } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   ScrollView,
//   TouchableOpacity,
//   StatusBar,
//   Dimensions,
// } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import Icon from 'react-native-vector-icons/Ionicons';

// const Notifications = ({ navigation }) => {
//   const [dimensions, setDimensions] = useState(Dimensions.get('window'));

//   const { width: screenWidth } = dimensions;
//   const isTablet = screenWidth >= 768;

//   useEffect(() => {
//     const subscription = Dimensions.addEventListener('change', ({ window }) => {
//       setDimensions(window);
//     });
//     return () => subscription?.remove();
//   }, []);

//   const notifications = {
//     latest: [
//       {
//         id: 1,
//         title: 'Order #10245 Confirmed',
//         description: 'Your order has been placed successfully.',
//         time: '2 min ago',
//       },
//       {
//         id: 2,
//         title: 'Order #10245 Ready for Collection',
//         description: 'Your order is now ready for pickup.',
//         time: '15 min ago',
//       },
//       {
//         id: 3,
//         title: 'Order #10246 Partially Fulfilled',
//         description: 'Some items were unavailable. Please check order details.',
//         time: '1 hour ago',
//       },
//     ],
//     earlier: [
//       {
//         id: 4,
//         title: 'Payment Successful',
//         description: 'Your payment of £560.25 has been processed.',
//         time: '2 hours ago',
//       },
//       {
//         id: 5,
//         title: 'Exclusive Offer!',
//         description: 'Get 10% off Frozen Foods this week.',
//         time: '3 hours ago',
//       },
//       {
//         id: 6,
//         title: 'New Arrival Alert',
//         description: 'Fresh fruits and vegetables are now in stock.',
//         time: '1 day ago',
//       },
//       {
//         id: 7,
//         title: 'Limited Time Deal',
//         description: 'Buy 2 cases of Coca-Cola, get 1 free!',
//         time: '1 day ago',
//       },
//       {
//         id: 8,
//         title: 'Price Drop',
//         description: 'Prices reduced on Dairy Essentials.',
//         time: '2 days ago',
//       },
//       {
//         id: 9,
//         title: 'Restock Reminder',
//         description: 'Your last order included basmati rice. Need to reorder?',
//         time: '2 days ago',
//       },
//       {
//         id: 10,
//         title: 'New Arrival Alert',
//         description: 'Fresh fruits and vegetables are now in stock.',
//         time: '3 days ago',
//       },
//       {
//         id: 11,
//         title: 'Limited Time Deal',
//         description: 'Buy 2 cases of Coca-Cola, get 1 free!',
//         time: '3 days ago',
//       },
//     ],
//   };

//   const handleGoBack = () => {
//     if (navigation && navigation.goBack) {
//       navigation.goBack();
//     }
//   };

//   const currentStyles = isTablet ? tabletStyles : styles;

//   const renderNotificationItem = (item) => (
//     <TouchableOpacity key={item.id} style={currentStyles.notificationItem}>
//       <View style={currentStyles.notificationContent}>
//         <Text style={currentStyles.notificationTitle}>{item.title}</Text>
//         <Text style={currentStyles.notificationDescription}>{item.description}</Text>
//       </View>
//       <Text style={currentStyles.notificationTime}>{item.time}</Text>
//     </TouchableOpacity>
//   );

//   const renderSection = (title, items) => (
//     <View style={currentStyles.section}>
//       <Text style={currentStyles.sectionTitle}>{title}</Text>
//       <View style={currentStyles.sectionContent}>
//         {items.map(item => renderNotificationItem(item))}
//       </View>
//     </View>
//   );

//   return (
//     <SafeAreaView style={currentStyles.container}>
//       <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

//       <ScrollView 
//         style={currentStyles.scrollView}
//         showsVerticalScrollIndicator={false}
//         contentContainerStyle={currentStyles.scrollContent}
//       >
//         {renderSection('Latest', notifications.latest)}
//         {renderSection('Earlier', notifications.earlier)}
//       </ScrollView>
//     </SafeAreaView>
//   );
// };

// // ==========================================
// // MOBILE STYLES (Original - Unchanged)
// // ==========================================
// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#F5F5F5',
//   },
//   header: {
//     backgroundColor: '#FFFFFF',
//     paddingVertical: 16,
//     paddingHorizontal: 20,
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     borderBottomWidth: 1,
//     borderBottomColor: '#F0F0F0',
//     elevation: 2,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.1,
//     shadowRadius: 2,
//   },
//   backButton: {
//     width: 32,
//     height: 32,
//     justifyContent: 'center',
//     alignItems: 'flex-start',
//   },
//   headerTitle: {
//     fontSize: 18,
//     fontWeight: '600',
//     color: '#000',
//     flex: 1,
//     textAlign: 'center',
//     marginRight: 32,
//   },
//   headerRight: {
//     width: 32,
//   },
//   scrollView: {
//     flex: 1,
//   },
//   scrollContent: {
//     paddingVertical: 16,
//   },
//   section: {
//     marginBottom: 24,
//   },
//   sectionTitle: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: '#000',
//     marginBottom: 12,
//     marginHorizontal: 20,
//   },
//   sectionContent: {
//     marginHorizontal: 16,
//   },
//   notificationItem: {
//     backgroundColor: '#FFFFFF',
//     borderRadius: 12,
//     flexDirection: 'row',
//     alignItems: 'flex-start',
//     justifyContent: 'space-between',
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     marginBottom: 8,
//     elevation: 1,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.05,
//     shadowRadius: 2,
//   },
//   notificationContent: {
//     flex: 1,
//     marginRight: 12,
//   },
//   notificationTitle: {
//     fontSize: 14,
//     fontWeight: '600',
//     color: '#000',
//     marginBottom: 4,
//     lineHeight: 18,
//   },
//   notificationDescription: {
//     fontSize: 12,
//     fontWeight: '400',
//     color: '#666',
//     lineHeight: 16,
//   },
//   notificationTime: {
//     fontSize: 11,
//     fontWeight: '400',
//     color: '#999',
//     marginTop: 2,
//   },
// });

// // ==========================================
// // TABLET STYLES (Separate - New)
// // ==========================================
// const tabletStyles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#F5F5F5',
//   },
//   header: {
//     backgroundColor: '#FFFFFF',
//     paddingVertical: 24,
//     paddingHorizontal: 40,
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     borderBottomWidth: 1,
//     borderBottomColor: '#F0F0F0',
//     elevation: 3,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.12,
//     shadowRadius: 4,
//   },
//   backButton: {
//     width: 44,
//     height: 44,
//     justifyContent: 'center',
//     alignItems: 'flex-start',
//   },
//   headerTitle: {
//     fontSize: 26,
//     fontWeight: '700',
//     color: '#000',
//     flex: 1,
//     textAlign: 'center',
//     marginRight: 44,
//   },
//   headerRight: {
//     width: 44,
//   },
//   scrollView: {
//     flex: 1,
//   },
//   scrollContent: {
//     paddingVertical: 30,
//     maxWidth: 1000,
//     alignSelf: 'center',
//     width: '100%',
//   },
//   section: {
//     marginBottom: 36,
//   },
//   sectionTitle: {
//     fontSize: 24,
//     fontWeight: '700',
//     color: '#000',
//     marginBottom: 20,
//     marginHorizontal: 40,
//   },
//   sectionContent: {
//     marginHorizontal: 40,
//   },
//   notificationItem: {
//     backgroundColor: '#FFFFFF',
//     borderRadius: 16,
//     flexDirection: 'row',
//     alignItems: 'flex-start',
//     justifyContent: 'space-between',
//     paddingHorizontal: 24,
//     paddingVertical: 20,
//     marginBottom: 16,
//     elevation: 2,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.08,
//     shadowRadius: 4,
//   },
//   notificationContent: {
//     flex: 1,
//     marginRight: 20,
//   },
//   notificationTitle: {
//     fontSize: 20,
//     fontWeight: '600',
//     color: '#000',
//     marginBottom: 8,
//     lineHeight: 26,
//   },
//   notificationDescription: {
//     fontSize: 18,
//     fontWeight: '400',
//     color: '#666',
//     lineHeight: 24,
//   },
//   notificationTime: {
//     fontSize: 16,
//     fontWeight: '500',
//     color: '#999',
//     marginTop: 4,
//   },
// });

// export default Notifications;


import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { font } from '../../Assets/fonts';  // ✅ Added font import
const {width: deviceWidth, height: deviceHeight} = Dimensions.get('window');
const baseWidth = 375; // Base width for standard scaling (iPhone 6/7/8)
const baseHeight = 667; // Base height for standard scaling (iPhone 6/7/8)
const scaleWidth = deviceWidth / baseWidth;
const scaleHeight = deviceHeight / baseHeight;
const scale = Math.min(scaleWidth, scaleHeight); // Use the smaller scale for better proportionality
const Notifications = ({ navigation }) => {
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));

  const { width: screenWidth } = dimensions;
  const isTablet = screenWidth >= 768;

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  const notifications = {
    latest: [
      {
        id: 1,
        title: 'Order #10245 Confirmed',
        description: 'Your order has been placed successfully.',
        time: '2 min ago',
      },
      {
        id: 2,
        title: 'Order #10245 Ready for Collection',
        description: 'Your order is now ready for pickup.',
        time: '15 min ago',
      },
      {
        id: 3,
        title: 'Order #10246 Partially Fulfilled',
        description: 'Some items were unavailable. Please check order details.',
        time: '1 hour ago',
      },
    ],
    earlier: [
      {
        id: 4,
        title: 'Payment Successful',
        description: 'Your payment of £560.25 has been processed.',
        time: '2 hours ago',
      },
      {
        id: 5,
        title: 'Exclusive Offer!',
        description: 'Get 10% off Frozen Foods this week.',
        time: '3 hours ago',
      },
      {
        id: 6,
        title: 'New Arrival Alert',
        description: 'Fresh fruits and vegetables are now in stock.',
        time: '1 day ago',
      },
      {
        id: 7,
        title: 'Limited Time Deal',
        description: 'Buy 2 cases of Coca-Cola, get 1 free!',
        time: '1 day ago',
      },
      {
        id: 8,
        title: 'Price Drop',
        description: 'Prices reduced on Dairy Essentials.',
        time: '2 days ago',
      },
      {
        id: 9,
        title: 'Restock Reminder',
        description: 'Your last order included basmati rice. Need to reorder?',
        time: '2 days ago',
      },
      {
        id: 10,
        title: 'New Arrival Alert',
        description: 'Fresh fruits and vegetables are now in stock.',
        time: '3 days ago',
      },
      {
        id: 11,
        title: 'Limited Time Deal',
        description: 'Buy 2 cases of Coca-Cola, get 1 free!',
        time: '3 days ago',
      },
    ],
  };

  const handleGoBack = () => {
    if (navigation && navigation.goBack) {
      navigation.goBack();
    }
  };

  const currentStyles = isTablet ? tabletStyles : styles;

  const renderNotificationItem = (item) => (
    <TouchableOpacity key={item.id} style={currentStyles.notificationItem}>
      <View style={currentStyles.notificationContent}>
        <Text style={currentStyles.notificationTitle}>{item.title}</Text>
        <Text style={currentStyles.notificationDescription}>{item.description}</Text>
      </View>
      <Text style={currentStyles.notificationTime}>{item.time}</Text>
    </TouchableOpacity>
  );

  const renderSection = (title, items) => (
    <View style={currentStyles.section}>
      <Text style={currentStyles.sectionTitle}>{title}</Text>
      <View style={currentStyles.sectionContent}>
        {items.map(item => renderNotificationItem(item))}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={currentStyles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <ScrollView 
        style={currentStyles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={currentStyles.scrollContent}
      >
        {renderSection('Latest', notifications.latest)}
        {renderSection('Earlier', notifications.earlier)}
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
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  backButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: font.semibold,  // ✅ Added
    fontWeight: '600',
    color: '#000',
    flex: 1,
    textAlign: 'center',
    marginRight: 32,
  },
  headerRight: {
    width: 32,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingVertical: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: font.semibold,  // ✅ Added
    fontWeight: '600',
    color: '#000',
    marginBottom: 12,
    marginHorizontal: 20,
  },
  sectionContent: {
    marginHorizontal: 16,
  },
  notificationItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 8,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  notificationContent: {
    flex: 1,
    marginRight: 12,
  },
  notificationTitle: {
    fontSize: 14,
    fontFamily: font.medium,  // ✅ Added
    fontWeight: '500',
    color: '#000',
    marginBottom: 4,
    lineHeight: 18,
  },
  notificationDescription: {
    fontSize: 12,
    fontFamily: font.regular,  // ✅ Added
    fontWeight: '400',
    color: '#7E7E7E',
    lineHeight: 16,
  },
  notificationTime: {
    fontSize: 11,
    fontFamily: font.regular,  // ✅ Added
    fontWeight: '400',
    color: '#999',
    marginTop: 2,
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
  header: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 24,
    paddingHorizontal: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontSize: 26,
    fontFamily: font.bold,  // ✅ Added
    fontWeight: '700',
    color: '#000',
    flex: 1,
    textAlign: 'center',
    marginRight: 44,
  },
  headerRight: {
    width: 44,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingVertical: 30,
    maxWidth: 1000,
    alignSelf: 'center',
    width: '100%',
  },
  section: {
    marginBottom: 36,
  },
  sectionTitle: {
    fontSize: 24,
    fontFamily: font.bold,  // ✅ Added
    fontWeight: '700',
    color: '#000',
    marginBottom: 20,
    marginHorizontal: 40,
  },
  sectionContent: {
    marginHorizontal: 40,
  },
  notificationItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 20,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  notificationContent: {
    flex: 1,
    marginRight: 20,
  },
  notificationTitle: {
    fontSize: 20,
    fontFamily: font.semibold,  // ✅ Added
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
    lineHeight: 26,
  },
  notificationDescription: {
    fontSize: 18,
    fontFamily: font.regular,  // ✅ Added
    fontWeight: '400',
    color: '#666',
    lineHeight: 24,
  },
  notificationTime: {
    fontSize: 16,
    fontFamily: font.medium,  // ✅ Added
    fontWeight: '500',
    color: '#999',
    marginTop: 4,
  },
});

export default Notifications;
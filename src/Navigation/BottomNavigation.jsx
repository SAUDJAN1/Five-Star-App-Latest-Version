import React, { useRef, useEffect, useState } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Ionicons';
import { View, StyleSheet, Animated, Dimensions, TouchableOpacity, Text, Alert } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import { useCart } from '../Context/CartContext';
import { useTranslation } from 'react-i18next';
import { font } from '../Assets/fonts';
import { GetNewArrivalProducts } from '../api/GetNewArrival_Products.js';

// Custom SVGs
import HomeIcon from '../Assets/Images/home.svg';
import HomeActiveIcon from '../Assets/Images/Homeactive.svg';
import MenuIcon from '../Assets/Images/menu.svg';
import MenuOutlineIcon from '../Assets/Images/menu_outline.svg';

// Screens
import Home from '../Screens/Home';
import Browse from '../Screens/Browse';
import Cart from '../Screens/Cart';
import Favorite from '../Screens/Favorite';
import Menu from '../Screens/Menu';

const Tab = createBottomTabNavigator();

const BottomTabs = () => {
  const { t } = useTranslation();
  const slideAnimation = useRef(new Animated.Value(0)).current;
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  
  const { width } = dimensions;
  const isTablet = width >= 768;
  const tabWidth = width / 5;

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  const animateToTab = (tabIndex) => {
    Animated.timing(slideAnimation, {
      toValue: tabIndex * tabWidth,
      duration: 300,
      useNativeDriver: false,
    }).start();
  };

  const CustomTabBar = ({ state, descriptors, navigation }) => {
    const { getTotalItemCount } = useCart();
    
    useEffect(() => {
      animateToTab(state.index);
    }, [state.index, tabWidth]);

    const cartCount = getTotalItemCount();
    
    const tabCenter = tabWidth / 2;
    const cutoutRadius = isTablet ? 20 : 40;

    const createTabWavePath = () => {
      const height = isTablet ? 100 : 85;
      const waveDepth = isTablet ? 3 : 10;
      
      return `
        M 0,${waveDepth}
        L ${tabCenter - cutoutRadius - 25},${waveDepth}
        Q ${tabCenter - cutoutRadius - 10},${waveDepth} ${tabCenter - cutoutRadius},${waveDepth + 15}
        Q ${tabCenter},${-cutoutRadius + 25} ${tabCenter + cutoutRadius},${waveDepth + 15}
        Q ${tabCenter + cutoutRadius + 10},${waveDepth} ${tabCenter + cutoutRadius + 25},${waveDepth}
        L ${tabWidth},${waveDepth}
        L ${tabWidth},${height}
        L 0,${height}
        Z
      `;
    };

    const CartIconWithBadge = ({ iconName, isFocused, size }) => (
      <View style={isTablet ? tabletStyles.cartIconContainer : styles.cartIconContainer}>
        <Icon
          name={iconName}
          size={size}
          color={isFocused ? "#fff" : "#888"}
        />
        {cartCount > 0 && (
          <View style={isTablet ? tabletStyles.cartBadge : styles.cartBadge}>
            <Text style={isTablet ? tabletStyles.cartBadgeText : styles.cartBadgeText}>
              {cartCount > 99 ? '99+' : cartCount}
            </Text>
          </View>
        )}
      </View>
    );

    const handleBrowsePress = async () => {
      try {
        console.log('🚀 Fetching new arrival products...');
        const response = await GetNewArrivalProducts();
        console.log('✅ New Arrival Products fetched:', response?.data);

        navigation.navigate('Browse', {
          newArrivals: response?.data || [],
        });
      } catch (error) {
        console.error('❌ Error fetching new arrivals:', error);
        Alert.alert('Error', 'Failed to fetch new arrival products. Please try again later.');
      }
    };

    // Get translated labels
    const getTabLabel = (routeName) => {
      switch (routeName) {
        case 'Home':
          return t('tabHome');
        case 'Browse':
          return t('tabBrowse');
        case 'Cart':
          return t('tabCart');
        case 'Favourite':
          return t('tabFavourites');
        case 'Menu':
          return t('tabMenu');
        default:
          return routeName;
      }
    };

    const currentStyles = isTablet ? tabletStyles : styles;
    const iconSize = isTablet ? 30 : 22;

    return (
      <View style={currentStyles.tabBarContainer}>
        <Animated.View
          style={[
            currentStyles.movingBackground,
            {
              transform: [{ translateX: slideAnimation }],
            },
          ]}
        >
          <Svg
            width={tabWidth}
            height={isTablet ? 100 : 85}
          >
            <Path d={createTabWavePath()} fill="#ffff" />
          </Svg>
        </Animated.View>
        
        <Animated.View
          style={[
            currentStyles.animatedBackground,
            { transform: [{ translateX: slideAnimation }], width: tabWidth },
          ]}
        >
          <View style={currentStyles.activeTabContainer}>
            <LinearGradient
              colors={['#000000', '#000000']}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={currentStyles.gradientBorder}
            >
              <LinearGradient
                colors={['#000000', '#000000']}
                start={{ x: 0.5, y: 1 }}
                end={{ x: 0.5, y: 0 }}
                style={currentStyles.activeTab}
              />
            </LinearGradient>
          </View>
        </Animated.View>

        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label = getTabLabel(route.name);
          const isFocused = state.index === index;

          let iconName;
          switch (route.name) {
            case 'Home':
              break;
            case 'Browse':
              iconName = isFocused ? 'grid' : 'grid-outline';
              break;
            case 'Cart':
              iconName = isFocused ? 'cart' : 'cart-outline';
              break;
            case 'Favourite':
              iconName = isFocused ? 'bookmark' : 'bookmark-outline';
              break;
            case 'Menu':
              break;
            default:
              iconName = 'home-outline';
          }

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            
            if (!isFocused && !event.defaultPrevented) {
              if (route.name === 'Browse') {
                handleBrowsePress();
              } else {
                navigation.navigate(route.name);
              }
            }
          };

          return (
            <TouchableOpacity key={route.key} style={currentStyles.tabItem} onPress={onPress}>
              <View style={[currentStyles.iconWrapper, isFocused && currentStyles.activeIconWrapper]}>
                {isFocused ? (
                  <View style={currentStyles.activeIconContainer}>
                    {route.name === 'Home' ? (
                      <HomeActiveIcon width={iconSize} height={iconSize} />
                    ) : route.name === 'Cart' ? (
                      <CartIconWithBadge iconName={iconName} isFocused={isFocused} size={iconSize} />
                    ) : route.name === 'Menu' ? (
                      <MenuOutlineIcon width={iconSize} height={iconSize} />
                    ) : (
                      <Icon name={iconName} size={iconSize} color="#fff" />
                    )}
                  </View>
                ) : (
                  <>
                    {route.name === 'Home' ? (
                      <HomeIcon width={iconSize} height={iconSize} />
                    ) : route.name === 'Cart' ? (
                      <CartIconWithBadge iconName={iconName} isFocused={isFocused} size={iconSize} />
                    ) : route.name === 'Menu' ? (
                      <MenuIcon width={iconSize} height={iconSize} />
                    ) : (
                      <Icon name={iconName} size={iconSize} color="#888" />
                    )}
                  </>
                )}
              </View>
              <View style={currentStyles.labelContainer}>
                <Animated.Text
                  style={[
                    currentStyles.labelText,
                    { 
                      color: isFocused ? '#000000' : '#616161', 
                      fontWeight: isFocused ? '600' : '500',
                      fontFamily: isFocused ? font.semibold : font.medium,
                    },
                  ]}
                >
                  {label}
                </Animated.Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    );
  };

  return (
    <Tab.Navigator screenOptions={{ headerShown: false }} tabBar={(props) => <CustomTabBar {...props} />}>
      <Tab.Screen name="Home" component={Home} />
      <Tab.Screen name="Browse" component={Browse} />
      <Tab.Screen name="Cart" component={Cart} />
      <Tab.Screen name="Favourite" component={Favorite} />
      <Tab.Screen name="Menu" component={Menu} />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBarContainer: {
    flexDirection: 'row',
    height: 85,
    paddingBottom: 20,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderRadius: 15,
    backgroundColor: '#fff',
  },
  movingBackground: {
    position: 'absolute',
    top: -25,
    height: 85,
    zIndex: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 10,
  },
  animatedBackground: {
    position: 'absolute',
    top: -35,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  activeTabContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  gradientBorder: {
    width: 53,
    height: 53,
    borderRadius: 30,
    padding: 3,
    top: 20,
  },
  activeTab: {
    flex: 1,
    borderRadius: 27,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeIconContainer: {
    position: 'absolute',
    top: -27,
    width: 70,
    height: 70,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 4,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 5,
    zIndex: 3,
  },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 1,
  },
  activeIconWrapper: {
    marginTop: -25,
  },
  labelContainer: {
    marginTop: 1,
  },
  labelText: {
    fontSize: 10,
    fontWeight: '500',
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  cartIconContainer: {
    position: 'relative',
  },
  cartBadge: {
    position: 'absolute',
    top: -8,
    right: -10,
    backgroundColor: '#FF4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    zIndex: 5,
  },
  cartBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontFamily: font.bold,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

const tabletStyles = StyleSheet.create({
  tabBarContainer: {
    flexDirection: 'row',
    height: 120,
    paddingBottom: 30,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderRadius: 20,
    backgroundColor: '#ffff',
  },
  movingBackground: {
    position: 'absolute',
    top: 0,
    height: 100,
    zIndex: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 12,
  },
  animatedBackground: {
    position: 'absolute',
    top: -60,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
    backgroundColor: "#ffff",
    borderTopRightRadius: 100,
    borderTopLeftRadius: 100,
  },
  activeTabContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  gradientBorder: {
    width: 85,
    height: 85,
    borderRadius: 100,
    padding: 4,
    top: 15,
  },
  activeTab: {
    flex: 1,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeIconContainer: {
    position: 'absolute',
    top: -50,
    width: 90,
    height: 90,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 4,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 8,
    zIndex: 3,
  },
  iconWrapper: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  activeIconWrapper: {
    marginTop: -35,
  },
  labelContainer: {
    marginTop: 2,
  },
  labelText: {
    fontSize: 18,
    fontFamily: font.bold,
    fontWeight: '700',
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  cartIconContainer: {
    position: 'relative',
  },
  cartBadge: {
    position: 'absolute',
    top: -10,
    right: -12,
    backgroundColor: '#FF4444',
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 5,
    zIndex: 5,
  },
  cartBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontFamily: font.bold,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default BottomTabs;
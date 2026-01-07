import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import BottomNavigation from '../Navigation/BottomNavigation.jsx';
import ResetPassword from '../Screens/ResetPassword.jsx';

// All Screens Import from Screen Folder
import RegsiterScreen from '../Screens/RegsiterScreen';
import SplashScreen from '../Screens/SplashScreen';
import SignIn from '../Screens/SignIn';
import SingleProduct from '../Screens/SingleProduct.jsx';
import MyOrders from '../Screens/MyOrders.jsx';
import Account from '../Screens/SubScreens/Account.jsx';
import Categories from '../Screens/SubScreens/Categories.jsx';
import Brands from '../Screens/SubScreens/Brands.jsx';
import Offers from '../Screens/SubScreens/Offers.jsx';
import LoginSessions from '../Screens/SubScreens/LoginSessions.jsx';
import Recent from '../Screens/SubScreens/Recent.jsx';
import Stock from '../Screens/SubScreens/StockCheckList.jsx';
import Support from '../Screens/SubScreens/Support.jsx';
import Logout from '../Screens/SubScreens/Logout.jsx';
import Logoutfinal from '../Screens/SubScreens/Logoutfinal.jsx';
import Orderdetails from '../Screens/SubScreens/Orderdetails.jsx';
import Search from '../Screens/SubScreens/Search.jsx';
import Checkout from '../Screens/SubScreens/Checkout.jsx';
import Verify from '../Screens/SubScreens/Verify';
import Settings from '../Screens/SubScreens/Settings';
import Authentication from '../Screens/SubScreens/Authentication.jsx';
import Notifications from '../Screens/SubScreens/Notifications.jsx';
import Changepassword from '../Screens/SubScreens/Changepassword.jsx';
import Resetpassword from '../Screens/SubScreens/Resetpassword.jsx';
import Thanks from '../Screens/SubScreens/Thanks.jsx';
import OTPVerification from '../Screens/SubScreens/OTPVerification.jsx';
import Verifyanddelete from '../Screens/SubScreens/Verifyanddelete.jsx';

const Stack = createNativeStackNavigator();

const StackNavigator = () => {
  const { t } = useTranslation();

  const defaultHeaderStyle = {
    headerShown: true,
    headerStyle: { backgroundColor: '#fff' },
    headerTintColor: '#000',
    headerTitleAlign: 'center',
  };

  return (
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Register" component={RegsiterScreen} />
      <Stack.Screen name="SignIn" component={SignIn} />
      <Stack.Screen name="SingleProduct" component={SingleProduct} />
      <Stack.Screen name="Checkout" component={Checkout} />
      <Stack.Screen name="Verify" component={Verify} />
      <Stack.Screen name="Settings" component={Settings} />
      <Stack.Screen name="Authentication" component={Authentication} />
      <Stack.Screen name="Thanks" component={Thanks} />

      <Stack.Screen
        name="Categories"
        component={Categories}
        options={{
          ...defaultHeaderStyle,
          title: t('screenCategories'),
        }}
      />

      <Stack.Screen
        name="Brands"
        component={Brands}
        options={{
          ...defaultHeaderStyle,
          title: t('screenBrands'),
        }}
      />

      <Stack.Screen
        name="Account"
        component={Account}
        options={{
          ...defaultHeaderStyle,
          title: t('screenAccount'),
        }}
      />

      <Stack.Screen
        name="Search"
        component={Search}
        options={{
          ...defaultHeaderStyle,
          title: t('screenSearch'),
        }}
      />

      <Stack.Screen
        name="Support"
        component={Support}
        options={{
          ...defaultHeaderStyle,
          title: t('screenSupport'),
        }}
      />

      <Stack.Screen
        name="Logout"
        component={Logout}
        options={{
          ...defaultHeaderStyle,
          title: t('screenLoginSessions'),
        }}
      />

      <Stack.Screen
        name="LoginSessions"
        component={LoginSessions}
        options={{
          ...defaultHeaderStyle,
          title: t('screenLoginSessions'),
        }}
      />

      <Stack.Screen
        name="Logoutfinal"
        component={Logoutfinal}
        options={{
          ...defaultHeaderStyle,
          title: t('screenLogout'),
        }}
      />

      <Stack.Screen
        name="Stock"
        component={Stock}
        options={{
          ...defaultHeaderStyle,
          title: t('screenStock'),
        }}
      />

      <Stack.Screen
        name="Offers"
        component={Offers}
        options={{
          ...defaultHeaderStyle,
          title: t('screenOffers'),
        }}
      />

      <Stack.Screen
        name="Recent"
        component={Recent}
        options={{
          ...defaultHeaderStyle,
          title: t('screenRecentOrders'),
        }}
      />

      <Stack.Screen
        name="Orderdetails"
        component={Orderdetails}
        options={{
          ...defaultHeaderStyle,
          title: t('screenOrderDetails'),
        }}
      />

      <Stack.Screen
        name="Notifications"
        component={Notifications}
        options={{
          ...defaultHeaderStyle,
          title: t('screenNotifications'),
        }}
      />

      <Stack.Screen
        name="Changepassword"
        component={Changepassword}
        options={{
          ...defaultHeaderStyle,
          title: t('screenChangePassword'),
        }}
      />

      <Stack.Screen
        name="ResetPassword"
        component={ResetPassword}
        options={{
          ...defaultHeaderStyle,
          title: t('screenResetPassword'),
        }}
      />

      <Stack.Screen
        name="MyOrders"
        component={MyOrders}
        options={{
          ...defaultHeaderStyle,
          title: t('screenMyOrders'),
        }}
      />

      <Stack.Screen
        name="Resetpassword"
        component={Resetpassword}
        options={{
          ...defaultHeaderStyle,
          title: t('screenResetPassword'),
        }}
      />

      <Stack.Screen
        name="OTPVerification"
        component={OTPVerification}
        options={{
          ...defaultHeaderStyle,
          title: t('screenTwoFactorAuth'),
        }}
      />

      <Stack.Screen
        name="Verifyanddelete"
        component={Verifyanddelete}
        options={{
          ...defaultHeaderStyle,
          title: t('screenTwoFactorAuth'),
        }}
      />

      <Stack.Screen name="BottomTabs" component={BottomNavigation} />
    </Stack.Navigator>
  );
};

export const StackNavigation = () => {
  return (
    <NavigationContainer>
      <StackNavigator />
    </NavigationContainer>
  );
};
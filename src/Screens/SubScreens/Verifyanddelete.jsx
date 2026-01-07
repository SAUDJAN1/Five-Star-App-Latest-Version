
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  StatusBar,
  Dimensions 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { font } from '../../Assets/fonts';
const {width: deviceWidth, height: deviceHeight} = Dimensions.get('window');
const baseWidth = 375; // Base width for standard scaling (iPhone 6/7/8)
const baseHeight = 667; // Base height for standard scaling (iPhone 6/7/8)
const scaleWidth = deviceWidth / baseWidth;
const scaleHeight = deviceHeight / baseHeight;
const scale = Math.min(scaleWidth, scaleHeight); // Use the smaller scale for better proportionality
const Verifyanddelete = ({ navigation, route }) => {
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const [isEnabled, setIsEnabled] = useState(true);
  const [showPhoneNumber, setShowPhoneNumber] = useState(true); // ✅ State to control phone number visibility
  
  const { phoneNumber = '+44 7700 900123' } = route.params || {};
  
  const { width: screenWidth } = dimensions;
  const isTablet = screenWidth >= 768;

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);
  
  const handleGoBack = () => {
    navigation.goBack();
  };

  // ✅ Toggle handler - Just toggle on/off, no navigation
  const handleToggle = () => {
    setIsEnabled(!isEnabled);
  };

  // ✅ Delete functionality - Just hide the phone number
  const handleDelete = () => {
    setShowPhoneNumber(false);
  };

  const currentStyles = isTablet ? tabletStyles : styles;

  // ✅ Custom Switch Component
  const CustomSwitch = ({ value, onValueChange }) => (
    <TouchableOpacity
      style={[currentStyles.customSwitch, value ? currentStyles.switchOn : currentStyles.switchOff]}
      onPress={onValueChange}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={['#CACACA', '#FBFBFB']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={[currentStyles.switchThumb, value ? currentStyles.thumbOn : currentStyles.thumbOff]}
      />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={currentStyles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F5F5" />

      {/* Content */}
      <View style={currentStyles.content}>
        {/* ✅ Toggle Section with direct action */}
        <View style={currentStyles.toggleSection}>
          <Text style={currentStyles.toggleTitle}>Two-Factor Authentication</Text>
          <CustomSwitch value={isEnabled} onValueChange={handleToggle} />
        </View>

        {/* Verified Information Box */}
        <View style={currentStyles.verifiedBox}>
          <Text style={currentStyles.verifiedDescription}>
            2FA via SMS is active. A 4-digit code will be sent to your phone for every login. This adds an extra layer of protection to your account.
          </Text>
        </View>

        {/* Phone Number Display with Delete */}
        {showPhoneNumber && (
          <View style={currentStyles.phoneContainer}>
            <View style={currentStyles.phoneInfoBox}>
              <View style={currentStyles.phoneTextContainer}>
                <Text style={currentStyles.phoneNumber}>{phoneNumber}</Text>
                <Text style={currentStyles.phoneSubtext}>Codes are by text message</Text>
                <Text style={currentStyles.verifiedText}>Verified</Text>
              </View>
              <TouchableOpacity onPress={handleDelete} style={currentStyles.deleteButton}>
                <Icon name="trash-outline" size={isTablet ? 26 : 24} color="#E74C3C" />
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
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
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  toggleSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
    paddingVertical: 4,
  },
  toggleTitle: {
    fontSize: 16,
    fontFamily: font.medium,
    fontWeight: '500',
    color: '#000000',
    flex: 1,
  },
  customSwitch: {
    width: 50,
    height: 26,
    borderRadius: 6,
    padding: 2,
    justifyContent: 'center',
  },
  switchOn: { 
    backgroundColor: 'black' 
  },
  switchOff: { 
    backgroundColor: '#E3E3E3' 
  },
  switchThumb: { 
    width: 18, 
    height: 18, 
    borderRadius: 3 
  },
  thumbOn: { 
    alignSelf: 'flex-end' 
  },
  thumbOff: { 
    alignSelf: 'flex-start' 
  },
  verifiedBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  verifiedDescription: {
    fontSize: 14,
    fontFamily: font.regular,
    fontWeight: '400',
    color: '#000000',
    lineHeight: 21,
  },
  phoneContainer: {
    marginBottom: 24,
  },
  phoneInfoBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  phoneTextContainer: {
    flex: 1,
  },
  phoneNumber: {
    fontSize: 16,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 6,
  },
  phoneSubtext: {
    fontSize: 13,
    fontFamily: font.regular,
    fontWeight: '400',
    color: '#666666',
    marginBottom: 6,
  },
  verifiedText: {
    fontSize: 13,
    fontFamily: font.medium,
    fontWeight: '500',
    color: '#4CAF50',
  },
  deleteButton: {
    padding: 8,
    marginLeft: 12,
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
  content: {
    flex: 1,
    paddingHorizontal: 60,
    paddingTop: 40,
    maxWidth: 800,
    alignSelf: 'center',
    width: '100%',
  },
  toggleSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 30,
    paddingVertical: 4,
  },
  toggleTitle: {
    fontSize: 22,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#000000',
    flex: 1,
  },
  customSwitch: {
    width: 70,
    height: 34,
    borderRadius: 8,
    padding: 3,
    justifyContent: 'center',
  },
  switchOn: { 
    backgroundColor: 'black' 
  },
  switchOff: { 
    backgroundColor: '#E3E3E3' 
  },
  switchThumb: { 
    width: 24, 
    height: 24, 
    borderRadius: 3 
  },
  thumbOn: { 
    alignSelf: 'flex-end' 
  },
  thumbOff: { 
    alignSelf: 'flex-start' 
  },
  verifiedBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 24,
    marginBottom: 24,
  },
  verifiedDescription: {
    fontSize: 18,
    fontFamily: font.regular,
    fontWeight: '400',
    color: '#000000',
    lineHeight: 28,
  },
  phoneContainer: {
    marginBottom: 36,
  },
  phoneInfoBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  phoneTextContainer: {
    flex: 1,
  },
  phoneNumber: {
    fontSize: 20,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 8,
  },
  phoneSubtext: {
    fontSize: 16,
    fontFamily: font.regular,
    fontWeight: '400',
    color: '#666666',
    marginBottom: 8,
  },
  verifiedText: {
    fontSize: 16,
    fontFamily: font.medium,
    fontWeight: '500',
    color: '#4CAF50',
  },
  deleteButton: {
    padding: 12,
    marginLeft: 16,
  },
});

export default Verifyanddelete;
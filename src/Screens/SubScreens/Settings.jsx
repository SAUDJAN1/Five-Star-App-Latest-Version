import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ScrollView,
  Dimensions,
  Alert,
  I18nManager,
  Modal,
  FlatList,
} from 'react-native';

// Force LTR layout
if (I18nManager.isRTL) {
  I18nManager.allowRTL(false);
  I18nManager.forceRTL(false);
}
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { useTranslation } from 'react-i18next';
import i18n from '../../Context/i18n.js';

import { font } from '../../Assets/fonts';
import Spush from '../../Assets/Images/spush.svg';
import Semail from '../../Assets/Images/semail.svg';
import Ssms from '../../Assets/Images/ssms.svg';
import Sorder from '../../Assets/Images/sorder.svg';
import Spayment from '../../Assets/Images/spayment.svg';
import Soffer from '../../Assets/Images/soffer.svg';
import Stwofactor from '../../Assets/Images/stwofactor.svg';
import Slogin from '../../Assets/Images/slogin.svg';
import Schange from '../../Assets/Images/schange.svg';
import Supdate from '../../Assets/Images/supdate.svg';

// ==========================================
// LANGUAGES LIST
// ==========================================
const LANGUAGES = [
  { code: 'en', name: 'English (UK)', nativeName: 'English', flag: '🇬🇧' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', flag: '🇵🇰' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷' },
  { code: 'zh', name: 'Chinese', nativeName: '中文', flag: '🇨🇳' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', flag: '🇧🇩' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', flag: '🇵🇹' },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', flag: '🇹🇷' },
];

const { width: deviceWidth, height: deviceHeight } = Dimensions.get('window');
const baseWidth = 375;
const baseHeight = 667;
const scaleWidth = deviceWidth / baseWidth;
const scaleHeight = deviceHeight / baseHeight;
const scale = Math.min(scaleWidth, scaleHeight);

const Settings = ({ navigation }) => {
  const { t } = useTranslation();
  
  const [notifications, setNotifications] = useState({
    pushNotification: false,
    emailNotification: true,
    smsNotification: false,
    orderUpdates: true,
    paymentAlerts: true,
    offersPromotions: true,
  });

  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const [languageModalVisible, setLanguageModalVisible] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(
    LANGUAGES.find(lang => lang.code === i18n.language) || LANGUAGES[0]
  );

  const { width: screenWidth, height: screenHeight } = dimensions;
  const isTablet = screenWidth >= 768;
  const isLandscape = screenWidth > screenHeight;

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  // Update selected language when i18n language changes
  useEffect(() => {
    const currentLang = LANGUAGES.find(lang => lang.code === i18n.language);
    if (currentLang) {
      setSelectedLanguage(currentLang);
    }
  }, [i18n.language]);

  const handleGoBack = () => {
    navigation.goBack();
  };

  const toggleNotification = (key) => {
    setNotifications((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSaveChanges = () => {
    console.log('Saving changes:', notifications);
    Alert.alert(t('success'), t('settingsSaved'));
  };

  const handleLanguagePress = () => {
    setLanguageModalVisible(true);
  };

  const handleLanguageSelect = async (language) => {
    try {
      await i18n.changeLanguage(language.code);
      setSelectedLanguage(language);
      setLanguageModalVisible(false);
      
      setTimeout(() => {
        Alert.alert(t('success'), t('languageChanged'));
      }, 300);
    } catch (error) {
      console.log('Error changing language:', error);
    }
  };

  const handleUpdateNow = () => {
    console.log('Update Now pressed');
  };

  // Select appropriate styles based on device and orientation
  const currentStyles =
    isTablet && isLandscape
      ? landscapeTabletStyles
      : isTablet
      ? tabletStyles
      : styles;
  const iconSize = isTablet ? 28 : 24;

  const CustomSwitch = ({ value, onValueChange }) => (
    <TouchableOpacity
      style={[
        currentStyles.customSwitch,
        value ? currentStyles.switchOn : currentStyles.switchOff,
      ]}
      onPress={onValueChange}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={['#CACACA', '#FBFBFB']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={[
          currentStyles.switchThumb,
          value ? currentStyles.thumbOn : currentStyles.thumbOff,
        ]}
      />
    </TouchableOpacity>
  );

  const NotificationItem = ({ icon, title, value, onToggle, customIcon }) => (
    <View style={currentStyles.notificationItem}>
      <View style={currentStyles.notificationLeft}>
        {customIcon ? (
          customIcon
        ) : (
          <Icon
            name={icon}
            size={iconSize}
            color="#8BC34A"
            style={currentStyles.notificationIcon}
          />
        )}
        <Text style={currentStyles.notificationText}>{title}</Text>
      </View>
      <CustomSwitch value={value} onValueChange={onToggle} />
    </View>
  );

  const MenuItemWithArrow = ({ icon, title, subtitle, onPress, customIcon }) => (
    <TouchableOpacity style={currentStyles.menuItem} onPress={onPress}>
      <View style={currentStyles.menuLeft}>
        {customIcon ? (
          customIcon
        ) : (
          <Icon
            name={icon}
            size={iconSize}
            color="#8BC34A"
            style={currentStyles.menuIcon}
          />
        )}
        <View style={currentStyles.menuTextContainer}>
          <Text style={currentStyles.menuText}>{title}</Text>
          {subtitle && (
            <Text style={currentStyles.menuSubtext}>{subtitle}</Text>
          )}
        </View>
      </View>
      <Icon name="chevron-forward" size={iconSize} color="#C4C4C4" />
    </TouchableOpacity>
  );

  const VersionInfoItem = ({ title, value }) => (
    <View style={currentStyles.versionInfoItem}>
      <Text style={currentStyles.versionLabel}>{title}</Text>
      <Text style={currentStyles.versionValue}>{value}</Text>
    </View>
  );

  // Language Item Component
  const LanguageItem = ({ item, isSelected, onSelect }) => (
    <TouchableOpacity
      style={[
        currentStyles.languageItem,
        isSelected && currentStyles.languageItemSelected,
      ]}
      onPress={() => onSelect(item)}
      activeOpacity={0.7}
    >
      <View style={currentStyles.languageItemLeft}>
        <Text style={currentStyles.languageFlag}>{item.flag}</Text>
        <View style={currentStyles.languageTextContainer}>
          <Text style={currentStyles.languageName}>{item.name}</Text>
          <Text style={currentStyles.languageNativeName}>{item.nativeName}</Text>
        </View>
      </View>
      {isSelected && (
        <Icon name="checkmark-circle" size={24} color="#4CAF50" />
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={currentStyles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <View style={currentStyles.header}>
        <TouchableOpacity style={currentStyles.backButton} onPress={handleGoBack}>
          <Icon name="arrow-back" size={isTablet ? 28 : 22} color="#333" />
        </TouchableOpacity>
        <Text style={currentStyles.headerTitle}>{t('settings')}</Text>
        <View style={currentStyles.headerRight} />
      </View>

      <ScrollView
        style={currentStyles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Notifications Section */}
        <View style={currentStyles.section}>
          <Text style={currentStyles.sectionTitle}>{t('notifications')}</Text>
          <View style={currentStyles.sectionContent}>
            <NotificationItem
              title={t('pushNotification')}
              value={notifications.pushNotification}
              onToggle={() => toggleNotification('pushNotification')}
              customIcon={
                <Spush
                  width={iconSize}
                  height={iconSize}
                  fill="#8BC34A"
                  style={currentStyles.notificationIcon}
                />
              }
            />
            <NotificationItem
              title={t('emailNotification')}
              value={notifications.emailNotification}
              onToggle={() => toggleNotification('emailNotification')}
              customIcon={
                <Semail
                  width={iconSize}
                  height={iconSize}
                  fill="#8BC34A"
                  style={currentStyles.notificationIcon}
                />
              }
            />
            <NotificationItem
              title={t('smsNotification')}
              value={notifications.smsNotification}
              onToggle={() => toggleNotification('smsNotification')}
              customIcon={
                <Ssms
                  width={iconSize}
                  height={iconSize}
                  fill="#8BC34A"
                  style={currentStyles.notificationIcon}
                />
              }
            />
            <NotificationItem
              title={t('orderUpdates')}
              value={notifications.orderUpdates}
              onToggle={() => toggleNotification('orderUpdates')}
              customIcon={
                <Sorder
                  width={iconSize}
                  height={iconSize}
                  fill="#8BC34A"
                  style={currentStyles.notificationIcon}
                />
              }
            />
            <NotificationItem
              title={t('paymentAlerts')}
              value={notifications.paymentAlerts}
              onToggle={() => toggleNotification('paymentAlerts')}
              customIcon={
                <Spayment
                  width={iconSize}
                  height={iconSize}
                  fill="#8BC34A"
                  style={currentStyles.notificationIcon}
                />
              }
            />
            <NotificationItem
              title={t('offersPromotions')}
              value={notifications.offersPromotions}
              onToggle={() => toggleNotification('offersPromotions')}
              customIcon={
                <Soffer
                  width={iconSize}
                  height={iconSize}
                  fill="#8BC34A"
                  style={currentStyles.notificationIcon}
                />
              }
            />
          </View>
        </View>

        {/* Language Section */}
        <View style={currentStyles.section}>
          <Text style={currentStyles.sectionTitle}>{t('language')}</Text>
          <View style={currentStyles.sectionContent}>
            <MenuItemWithArrow
              title={selectedLanguage.name}
              subtitle={selectedLanguage.nativeName !== selectedLanguage.name ? selectedLanguage.nativeName : null}
              onPress={handleLanguagePress}
              customIcon={
                <Text style={currentStyles.languageFlagIcon}>{selectedLanguage.flag}</Text>
              }
            />
          </View>
        </View>

        {/* Privacy & Security Section */}
        <View style={currentStyles.section}>
          <Text style={currentStyles.sectionTitle}>{t('privacySecurity')}</Text>
          <View style={currentStyles.sectionContent}>
            <MenuItemWithArrow
              title={t('twoFactorAuth')}
              onPress={() => navigation.navigate('Authentication')}
              customIcon={
                <Stwofactor
                  width={iconSize}
                  height={iconSize}
                  fill="#8BC34A"
                  style={currentStyles.notificationIcon}
                />
              }
            />
            <MenuItemWithArrow
              title={t('loginSessions')}
              onPress={() => navigation.navigate('LoginSessions')}
              customIcon={
                <Slogin
                  width={iconSize}
                  height={iconSize}
                  fill="#8BC34A"
                  style={currentStyles.notificationIcon}
                />
              }
            />
            <MenuItemWithArrow
              title={t('changePassword')}
              onPress={() => navigation.navigate('Changepassword')}
              customIcon={
                <Schange
                  width={iconSize}
                  height={iconSize}
                  fill="#8BC34A"
                  style={currentStyles.notificationIcon}
                />
              }
            />
          </View>
        </View>

        {/* App Version & Updates Section */}
        <View style={currentStyles.section}>
          <Text style={currentStyles.sectionTitle}>{t('appVersion')}</Text>
          <View style={currentStyles.sectionContent}>
            <View style={currentStyles.versionSection}>
              <VersionInfoItem title={t('currentVersion')} value="1.0.0" />
              <VersionInfoItem title={t('latestVersion')} value="1.1.0" />
              <View style={currentStyles.divider} />
              <MenuItemWithArrow
                title={t('updateNow')}
                onPress={handleUpdateNow}
                customIcon={
                  <Supdate
                    width={iconSize}
                    height={iconSize}
                    fill="#8BC34A"
                    style={currentStyles.menuIcon}
                  />
                }
              />
            </View>
          </View>
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>

      <View style={currentStyles.bottomSection}>
        <TouchableOpacity
          onPress={handleSaveChanges}
          activeOpacity={0.8}
          style={{ borderRadius: 8 }}
        >
          <LinearGradient
            colors={['#000000', '#252525']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={currentStyles.saveButton}
          >
            <Text style={currentStyles.saveButtonText}>{t('saveChanges')}</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Language Selection Modal */}
      <Modal
        visible={languageModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setLanguageModalVisible(false)}
      >
        <View style={currentStyles.modalOverlay}>
          <View style={currentStyles.modalContainer}>
            {/* Modal Header */}
            <View style={currentStyles.modalHeader}>
              <Text style={currentStyles.modalTitle}>{t('selectLanguage')}</Text>
              <TouchableOpacity
                style={currentStyles.modalCloseButton}
                onPress={() => setLanguageModalVisible(false)}
              >
                <Icon name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            {/* Language List */}
            <FlatList
              data={LANGUAGES}
              keyExtractor={(item) => item.code}
              renderItem={({ item }) => (
                <LanguageItem
                  item={item}
                  isSelected={selectedLanguage.code === item.code}
                  onSelect={handleLanguageSelect}
                />
              )}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={currentStyles.languageList}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

// ==========================================
// MOBILE STYLES
// ==========================================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5', direction: 'ltr' },
  header: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    direction: 'ltr',
  },
  backButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'flex-start',
    direction: 'ltr',
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#000',
    flex: 1,
    textAlign: 'center',
    marginRight: 32,
  },
  headerRight: { width: 32 },
  scrollView: { flex: 1, backgroundColor: '#F5F5F5' },
  section: { marginTop: 24 },
  sectionTitle: {
    fontSize: 16,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#000',
    marginBottom: 12,
    marginLeft: 16,
  },
  sectionContent: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    marginHorizontal: 16,
    paddingVertical: 4,
  },
  notificationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 16,
    direction: 'ltr',
  },
  notificationLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, direction: 'ltr' },
  notificationIcon: { marginRight: 12, width: 20 },
  notificationText: {
    fontSize: 16,
    fontFamily: font.medium,
    fontWeight: '500',
    color: 'black',
    flex: 1,
  },
  customSwitch: {
    width: 50,
    height: 24,
    borderRadius: 6,
    padding: 2,
    justifyContent: 'center',
  },
  switchOn: { backgroundColor: 'black' },
  switchOff: { backgroundColor: '#E3E3E3' },
  switchThumb: { width: 16, height: 16, borderRadius: 2 },
  thumbOn: { alignSelf: 'flex-end' },
  thumbOff: { alignSelf: 'flex-start' },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 16,
    direction: 'ltr',
  },
  menuLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, direction: 'ltr' },
  menuIcon: { marginRight: 12, width: 20 },
  menuTextContainer: { flex: 1 },
  menuText: {
    fontSize: 16,
    fontFamily: font.medium,
    fontWeight: '500',
    color: 'black',
  },
  menuSubtext: {
    fontSize: 12,
    fontFamily: font.regular,
    color: '#666',
    marginTop: 2,
  },
  languageFlagIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  versionSection: { paddingVertical: 8 },
  versionInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    direction: 'ltr',
  },
  versionLabel: {
    fontSize: 16,
    fontFamily: font.regular,
    fontWeight: '400',
    color: 'black',
  },
  versionValue: {
    fontSize: 16,
    fontFamily: font.regular,
    fontWeight: '400',
    color: 'black',
  },
  divider: {
    height: 0.5,
    backgroundColor: '#F5F5F5',
    marginHorizontal: 16,
    marginVertical: 8,
  },
  bottomSection: {
    backgroundColor: '#FFF',
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingBottom: 32,
  },
  saveButton: {
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  saveButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontFamily: font.semibold,
    fontWeight: '600',
    textAlign: 'center',
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '70%',
    paddingBottom: 34,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#000',
  },
  modalCloseButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  languageList: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 20,
  },
  languageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginVertical: 4,
    backgroundColor: '#F9F9F9',
  },
  languageItemSelected: {
    backgroundColor: '#E8F5E9',
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  languageItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  languageFlag: {
    fontSize: 28,
    marginRight: 14,
  },
  languageTextContainer: {
    flex: 1,
  },
  languageName: {
    fontSize: 16,
    fontFamily: font.medium,
    fontWeight: '500',
    color: '#000',
  },
  languageNativeName: {
    fontSize: 13,
    fontFamily: font.regular,
    color: '#666',
    marginTop: 2,
  },
});

// ==========================================
// TABLET PORTRAIT STYLES
// ==========================================
const tabletStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5', direction: 'ltr' },
  header: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 24,
    paddingHorizontal: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    direction: 'ltr',
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'flex-start',
    direction: 'ltr',
  },
  headerTitle: {
    fontSize: 26,
    fontFamily: font.bold,
    fontWeight: '700',
    color: '#000',
    flex: 1,
    textAlign: 'center',
    marginRight: 44,
  },
  headerRight: { width: 44 },
  scrollView: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    maxWidth: 1000,
    alignSelf: 'center',
    width: '100%',
  },
  section: { marginTop: 32 },
  sectionTitle: {
    fontSize: 22,
    fontFamily: font.bold,
    fontWeight: '700',
    color: '#000',
    marginBottom: 16,
    marginLeft: 40,
  },
  sectionContent: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    marginHorizontal: 40,
    paddingVertical: 8,
  },
  notificationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 20,
    paddingHorizontal: 24,
    direction: 'ltr',
  },
  notificationLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, direction: 'ltr' },
  notificationIcon: { marginRight: 18, width: 28 },
  notificationText: {
    fontSize: 20,
    fontFamily: font.medium,
    fontWeight: '500',
    color: '#333',
    flex: 1,
  },
  customSwitch: {
    width: 70,
    height: 34,
    borderRadius: 8,
    padding: 3,
    justifyContent: 'center',
  },
  switchOn: { backgroundColor: 'black' },
  switchOff: { backgroundColor: '#E3E3E3' },
  switchThumb: { width: 24, height: 24, borderRadius: 3 },
  thumbOn: { alignSelf: 'flex-end' },
  thumbOff: { alignSelf: 'flex-start' },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 20,
    paddingHorizontal: 24,
    direction: 'ltr',
  },
  menuLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, direction: 'ltr' },
  menuIcon: { marginRight: 18, width: 28 },
  menuTextContainer: { flex: 1 },
  menuText: {
    fontSize: 20,
    fontFamily: font.medium,
    fontWeight: '500',
    color: '#333',
  },
  menuSubtext: {
    fontSize: 14,
    fontFamily: font.regular,
    color: '#666',
    marginTop: 2,
  },
  languageFlagIcon: {
    fontSize: 28,
    marginRight: 18,
  },
  versionSection: { paddingVertical: 12 },
  versionInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    direction: 'ltr',
  },
  versionLabel: {
    fontSize: 20,
    fontFamily: font.medium,
    fontWeight: '500',
    color: '#333',
  },
  versionValue: {
    fontSize: 20,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#666',
  },
  divider: {
    height: 1,
    backgroundColor: '#F5F5F5',
    marginHorizontal: 24,
    marginVertical: 12,
  },
  bottomSection: {
    backgroundColor: '#FFF',
    paddingHorizontal: 40,
    paddingVertical: 24,
    paddingBottom: 40,
  },
  saveButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    maxWidth: 1000,
    alignSelf: 'center',
    width: '100%',
  },
  saveButtonText: {
    color: '#FFF',
    fontSize: 22,
    fontFamily: font.bold,
    fontWeight: '700',
    textAlign: 'center',
  },
  // Modal Styles - Tablet
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: '#FFF',
    borderRadius: 24,
    width: '60%',
    maxWidth: 500,
    maxHeight: '70%',
    paddingBottom: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  modalTitle: {
    fontSize: 22,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#000',
  },
  modalCloseButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  languageList: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
  },
  languageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 14,
    marginVertical: 6,
    backgroundColor: '#F9F9F9',
  },
  languageItemSelected: {
    backgroundColor: '#E8F5E9',
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  languageItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  languageFlag: {
    fontSize: 32,
    marginRight: 16,
  },
  languageTextContainer: {
    flex: 1,
  },
  languageName: {
    fontSize: 18,
    fontFamily: font.medium,
    fontWeight: '500',
    color: '#000',
  },
  languageNativeName: {
    fontSize: 14,
    fontFamily: font.regular,
    color: '#666',
    marginTop: 2,
  },
});

// ==========================================
// TABLET LANDSCAPE STYLES
// ==========================================
const landscapeTabletStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5', direction: 'ltr' },
  header: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 20,
    paddingHorizontal: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    direction: 'ltr',
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'flex-start',
    direction: 'ltr',
  },
  headerTitle: {
    fontSize: 24,
    fontFamily: font.bold,
    fontWeight: '700',
    color: '#000',
    flex: 1,
    textAlign: 'center',
    marginRight: 44,
  },
  headerRight: { width: 44 },
  scrollView: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    maxWidth: 1400,
    alignSelf: 'center',
    width: '100%',
  },
  section: { marginTop: 24 },
  sectionTitle: {
    fontSize: 20,
    fontFamily: font.bold,
    fontWeight: '700',
    color: '#000',
    marginBottom: 14,
    marginLeft: 60,
  },
  sectionContent: {
    backgroundColor: '#FFF',
    borderRadius: 14,
    marginHorizontal: 60,
    paddingVertical: 6,
  },
  notificationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 20,
    direction: 'ltr',
  },
  notificationLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, direction: 'ltr' },
  notificationIcon: { marginRight: 16, width: 28 },
  notificationText: {
    fontSize: 18,
    fontFamily: font.medium,
    fontWeight: '500',
    color: '#333',
    flex: 1,
  },
  customSwitch: {
    width: 65,
    height: 32,
    borderRadius: 7,
    padding: 3,
    justifyContent: 'center',
  },
  switchOn: { backgroundColor: '#A7C257' },
  switchOff: { backgroundColor: '#E3E3E3' },
  switchThumb: { width: 22, height: 22, borderRadius: 3 },
  thumbOn: { alignSelf: 'flex-end' },
  thumbOff: { alignSelf: 'flex-start' },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 20,
    direction: 'ltr',
  },
  menuLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, direction: 'ltr' },
  menuIcon: { marginRight: 16, width: 28 },
  menuTextContainer: { flex: 1 },
  menuText: {
    fontSize: 18,
    fontFamily: font.medium,
    fontWeight: '500',
    color: '#333',
  },
  menuSubtext: {
    fontSize: 13,
    fontFamily: font.regular,
    color: '#666',
    marginTop: 2,
  },
  languageFlagIcon: {
    fontSize: 26,
    marginRight: 16,
  },
  versionSection: { paddingVertical: 10 },
  versionInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 20,
    direction: 'ltr',
  },
  versionLabel: {
    fontSize: 18,
    fontFamily: font.medium,
    fontWeight: '500',
    color: '#333',
  },
  versionValue: {
    fontSize: 18,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#666',
  },
  divider: {
    height: 1,
    backgroundColor: '#F5F5F5',
    marginHorizontal: 20,
    marginVertical: 10,
  },
  bottomSection: {
    backgroundColor: '#FFF',
    paddingHorizontal: 60,
    paddingVertical: 20,
    paddingBottom: 32,
  },
  saveButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    maxWidth: 1400,
    alignSelf: 'center',
    width: '100%',
  },
  saveButtonText: {
    color: '#FFF',
    fontSize: 20,
    fontFamily: font.bold,
    fontWeight: '700',
    textAlign: 'center',
  },
  // Modal Styles - Landscape Tablet
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    width: '40%',
    maxWidth: 450,
    maxHeight: '80%',
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#000',
  },
  modalCloseButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  languageList: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 20,
  },
  languageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 12,
    marginVertical: 5,
    backgroundColor: '#F9F9F9',
  },
  languageItemSelected: {
    backgroundColor: '#E8F5E9',
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  languageItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  languageFlag: {
    fontSize: 28,
    marginRight: 14,
  },
  languageTextContainer: {
    flex: 1,
  },
  languageName: {
    fontSize: 16,
    fontFamily: font.medium,
    fontWeight: '500',
    color: '#000',
  },
  languageNativeName: {
    fontSize: 13,
    fontFamily: font.regular,
    color: '#666',
    marginTop: 2,
  },
});

export default Settings;
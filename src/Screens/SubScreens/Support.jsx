
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView,
  Dimensions
} from 'react-native';
import { font } from '../../Assets/fonts';  // ✅ Added font import
import Hwhatsapp from '../../Assets/Images/hwhatsapp.svg';
import Termscondition from '../../Assets/Images/termscondition.svg';
const {width: deviceWidth, height: deviceHeight} = Dimensions.get('window');
const baseWidth = 375; // Base width for standard scaling (iPhone 6/7/8)
const baseHeight = 667; // Base height for standard scaling (iPhone 6/7/8)
const scaleWidth = deviceWidth / baseWidth;
const scaleHeight = deviceHeight / baseHeight;
const scale = Math.min(scaleWidth, scaleHeight); // Use the smaller scale for better proportionality
const Support = () => {
  const [expandedFAQ, setExpandedFAQ] = useState(0); 
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));

  const { width: screenWidth } = dimensions;
  const isTablet = screenWidth >= 768;

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  const faqData = [
    {
      id: 0,
      question: 'How do I add a new payment method?',
      answer: `How to add a New Payment Method:
Go to Menu → Wallet → Add Payment Method
Select your preferred option: Credit/Debit Card, Google Pay, Apple Pay, or Bank Transfer
Enter your details and tap Save
You can also save a new payment option directly while checking out – just tick Save this payment method and it will be added to your Wallet.`
    },
    {
      id: 1,
      question: 'Can I use multiple payment methods?',
      answer: 'Yes, you can add and use multiple payment methods. You can switch between them during checkout or manage them in your Wallet settings.'
    },
    {
      id: 2,
      question: 'How do I update the app?',
      answer: 'To update the app, go to your device\'s app store (Google Play Store or Apple App Store), search for the app, and tap "Update" if available.'
    },
    {
      id: 3,
      question: 'What should I do if my payment fails?',
      answer: 'If your payment fails, please check your internet connection, verify your payment details, and ensure you have sufficient funds. Contact support if the issue persists.'
    },
    {
      id: 4,
      question: 'Is my data secure?',
      answer: 'Yes, we use industry-standard encryption and security measures to protect your personal and payment information. Your data is stored securely and never shared with unauthorized parties.'
    },
    {
      id: 5,
      question: 'How do I contact support?',
      answer: 'You can contact our support team through the Chat on WhatsApp option below, or email us directly. We\'re here to help 24/7.'
    },
    {
      id: 6,
      question: 'Can I use the app on multiple devices?',
      answer: 'Yes, you can use the same account on multiple devices. Just log in with your credentials on any device to access your account.'
    }
  ];

  const toggleFAQ = (id) => {
    setExpandedFAQ(expandedFAQ === id ? -1 : id);
  };

  const currentStyles = isTablet ? tabletStyles : styles;
  const iconSize = isTablet ? 36 : 25;

  const renderFAQItem = (item) => (
    <View key={item.id} style={currentStyles.faqItem}>
      <TouchableOpacity 
        style={currentStyles.faqHeader}
        onPress={() => toggleFAQ(item.id)}
      >
        <Text style={currentStyles.faqQuestion}>{item.question}</Text>
        <Text style={currentStyles.expandIcon}>
          {expandedFAQ === item.id ? '×' : '+'}
        </Text>
      </TouchableOpacity>
      
      {expandedFAQ === item.id && (
        <View style={currentStyles.faqAnswer}>
          <Text style={currentStyles.answerText}>{item.answer}</Text>
        </View>
      )}
    </View>
  );

  return (
    <ScrollView style={currentStyles.container} showsVerticalScrollIndicator={false}>
      <View style={currentStyles.section}>
        <Text style={currentStyles.sectionTitle}>FAQs</Text>
        <View style={currentStyles.faqContainer}>
          {faqData.map(renderFAQItem)}
        </View>
      </View>

      <View style={currentStyles.section}>
        <Text style={currentStyles.sectionTitle}>Customer Support</Text>
        <TouchableOpacity style={currentStyles.supportOption}>
          <View style={currentStyles.supportContent}>
            <Hwhatsapp
              width={iconSize}
              height={iconSize}
              fill="#648F00"
              style={{ marginRight: isTablet ? 18 : 13 }}
            />
            <Text style={currentStyles.supportText}>Chat on WhatsApp</Text>
          </View>
          <Text style={currentStyles.arrow}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={currentStyles.section}>
        <Text style={currentStyles.sectionTitle}>Terms & Conditions</Text>
        <TouchableOpacity style={currentStyles.supportOption}>
          <View style={currentStyles.supportContent}>
            <Termscondition
              width={iconSize}
              height={iconSize}
              fill="#648F00"
              style={{ marginRight: isTablet ? 18 : 13 }}
            />
            <Text style={currentStyles.supportText}>Terms & Conditions</Text>
          </View>
          <Text style={currentStyles.arrow}>›</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

// ==========================================
// MOBILE STYLES
// ==========================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    width: '100%',
    Radius: 12,
    margin: 'auto'
  },
  section: {
    marginBottom: 0,
    marginTop: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: font.semibold,  // ✅ Added
    fontWeight: '600',
    color: '#000000',
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  faqContainer: {
    paddingHorizontal: 20,
  },
  faqItem: {
    backgroundColor: '#fff',
    borderRadius: 10,
    overflow: 'hidden',
    shadowColor: '#000',
  },
  faqHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    fontSize: 20,
    marginBottom: -10,
  },
  faqQuestion: {
    flex: 1,
    fontSize: 14,
    fontFamily: font.medium,  // ✅ Added
    fontWeight: '500',
    color: '#000000',
    lineHeight: 22,
  },
  expandIcon: {
    fontSize: 25,
    fontFamily: font.light,  // ✅ Added
    fontWeight: '300',
    color: '#000000',
    marginLeft: 12,
    marginTop: -10,
  },
  faqAnswer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: '#EDF4D9',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  answerText: {
    fontSize: 12,
    fontFamily: font.regular,  // ✅ Added
    color: '#454545',
    lineHeight: 20,
    textAlign: 'left',
    fontWeight: '400',
  },
  supportOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 8,
    paddingHorizontal: 20,
    marginHorizontal: 20,
    borderRadius: 8,
  },
  supportContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  whatsappIcon: {
    fontSize: 20,
    marginRight: 12,
    Color: '#648F00',
  },
  termsIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  supportText: {
    fontSize: 16,
    fontFamily: font.medium,  // ✅ Added
    fontWeight: '500',
    color: '#000000',
  },
  arrow: {
    fontSize: 20,
    fontFamily: font.bold,  // ✅ Added
    color: '#ccc',
    fontWeight: 'bold',
  },
});

// ==========================================
// TABLET STYLES
// ==========================================
const tabletStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    width: '100%',
    maxWidth: 1000,
    alignSelf: 'center',
  },
  section: {
    marginBottom: 0,
    marginTop: 30,
  },
  sectionTitle: {
    fontSize: 24,
    fontFamily: font.bold,  // ✅ Added
    fontWeight: '700',
    color: '#000000',
    marginBottom: 24,
    paddingHorizontal: 40,
  },
  faqContainer: {
    paddingHorizontal: 40,
    gap: 16,
  },
  faqItem: {
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 2,
    marginBottom: 16,
  },
  faqHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 24,
    fontSize: 24,
    marginBottom: -10,
  },
  faqQuestion: {
    flex: 1,
    fontSize: 20,
    fontFamily: font.semibold,  // ✅ Added
    fontWeight: '600',
    color: '#000000',
    lineHeight: 30,
  },
  expandIcon: {
    fontSize: 36,
    fontFamily: font.light,  // ✅ Added
    fontWeight: '300',
    color: '#000000',
    marginLeft: 20,
    marginTop: -10,
  },
  faqAnswer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
    backgroundColor: '#EDF4D9',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  answerText: {
    fontSize: 18,
    fontFamily: font.regular,  // ✅ Added
    color: '#666',
    lineHeight: 28,
    textAlign: 'left',
    fontWeight: '400',
  },
  supportOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 20,
    paddingHorizontal: 30,
    marginHorizontal: 40,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  supportContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  whatsappIcon: {
    fontSize: 28,
    marginRight: 18,
    Color: '#648F00',
  },
  termsIcon: {
    fontSize: 28,
    marginRight: 18,
  },
  supportText: {
    fontSize: 22,
    fontFamily: font.semibold,  // ✅ Added
    fontWeight: '600',
    color: '#000000',
  },
  arrow: {
    fontSize: 28,
    fontFamily: font.bold,  // ✅ Added
    color: '#ccc',
    fontWeight: 'bold',
  },
});

export default Support;
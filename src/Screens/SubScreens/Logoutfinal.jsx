// import React from 'react';
// import { View, Text, StyleSheet, TouchableOpacity, Image, Alert } from 'react-native';

// const Logoutfinal = ({ navigation }) => {
//   const handleLogout = () => {
//     Alert.alert(
//       'Confirm Logout',
//       'Are you sure you want to log out?',
//       [
//         { text: 'No', style: 'cancel' },
//         { text: 'Cancel', onPress: () => {} },
//         { text: 'Yes', onPress: () => console.log('Logged out') },
//       ]
//     );
//   };

//   return (
//     <View style={styles.container}>
//       <Image
//         source={{ uri: 'https://via.placeholder.com/150' }}
//         style={styles.logo}
//       />
//       <Text style={styles.title}>Are you sure you want to log out?</Text>
//       <Text style={styles.subtitle}>You can always log back in anytime.</Text>

//       <View style={styles.buttonContainer}>
//         <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
//           <Text style={styles.logoutText}>Log Out</Text>
//         </TouchableOpacity>

//         <TouchableOpacity style={styles.cancelButton} onPress={() => navigation.goBack()}>
//           <Text style={styles.cancelText}>Cancel</Text>
//         </TouchableOpacity>
//       </View>
//     </View>
//   );
// };




// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     padding: 24,
//     backgroundColor: '#F8F9FB',
//   },
//   logo: {
//     width: 120,
//     height: 120,
//     marginBottom: 40,
//     borderRadius: 60,
//   },
//   title: {
//     fontSize: 24,
//     fontWeight: '600',
//     textAlign: 'center',
//     marginBottom: 10,
//     color: '#333',
//   },
//   subtitle: {
//     fontSize: 16,
//     color: '#666',
//     textAlign: 'center',
//     marginBottom: 30,
//     paddingHorizontal: 20,
//   },
//   buttonContainer: {
//     width: '100%',
//   },
//   logoutButton: {
//     backgroundColor: 'black',
//     paddingVertical: 14,
//     borderRadius: 12,
//     marginBottom: 15,
//   },
//   logoutText: {
//     color: '#fff',
//     textAlign: 'center',
//     fontSize: 18,
//     fontWeight: '600',
//   },
//   cancelButton: {
//     backgroundColor: '#E9ECEF',
//     paddingVertical: 14,
//     borderRadius: 12,
//   },
//   cancelText: {
//     color: '#333',
//     textAlign: 'center',
//     fontSize: 18,
//     fontWeight: '600',
//   },
// });

// export default Logoutfinal;


import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Alert } from 'react-native';
import { CommonActions } from '@react-navigation/native'; // ✅ Import this
import { useCart } from '../../Context/CartContext';

const Logoutfinal = ({ navigation }) => {
  const { logoutUser } = useCart();

  const handleLogout = () => {
    Alert.alert(
      'Confirm Logout',
      'Are you sure you want to log out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Yes', 
          onPress: () => {
            logoutUser();
            
            // ✅ Simple navigation
            navigation.navigate('Register');
          } 
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Image
        source={{ uri: 'https://via.placeholder.com/150' }}
        style={styles.logo}
      />
      <Text style={styles.title}>Are you sure you want to log out?</Text>
      <Text style={styles.subtitle}>You can always log back in anytime.</Text>

      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.cancelButton} onPress={() => navigation.goBack()}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};





const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#F8F9FB',
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: 40,
    borderRadius: 60,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 10,
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
    paddingHorizontal: 20,
  },
  buttonContainer: {
    width: '100%',
  },
  logoutButton: {
    backgroundColor: 'black',
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 15,
  },
  logoutText: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '600',
  },
  cancelButton: {
    backgroundColor: '#E9ECEF',
    paddingVertical: 14,
    borderRadius: 12,
  },
  cancelText: {
    color: '#333',
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '600',
  },
});

export default Logoutfinal;


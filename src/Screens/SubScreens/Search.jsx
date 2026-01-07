






// import React, { useState, useEffect } from 'react';
// import {
//   View,
//   Text,
//   TextInput,
//   ScrollView,
//   TouchableOpacity,
//   StyleSheet,
//   FlatList,
//   Image,
//   Dimensions,
// } from 'react-native';
// import Icon from 'react-native-vector-icons/Ionicons';
// import { ActivityIndicator } from 'react-native';
// import { GetAllCategories } from '../../api/Product-categories.js';
// import { GetAllProductBrands } from '../../api/Allproductbrand.js';
// import { IMAGES_URL } from '../../constant/constant';
// const {width: deviceWidth, height: deviceHeight} = Dimensions.get('window');
// const baseWidth = 375; // Base width for standard scaling (iPhone 6/7/8)
// const baseHeight = 667; // Base height for standard scaling (iPhone 6/7/8)
// const scaleWidth = deviceWidth / baseWidth;
// const scaleHeight = deviceHeight / baseHeight;
// const scale = Math.min(scaleWidth, scaleHeight); // Use the smaller scale for better proportionality
// const Search = ({ navigation }) => {
//   const [searchQuery, setSearchQuery] = useState('');
//   const [searchResults, setSearchResults] = useState([]);
//   const [categories, setCategories] = useState([]); // ✅ NEW
//   const [categoriesLoading, setCategoriesLoading] = useState(true); // ✅ NEW
//   const [brands, setBrands] = useState([]); // ✅ NEW
//   const [brandsLoading, setBrandsLoading] = useState(true); // ✅ NEW
//   const [recentSearches, setRecentSearches] = useState([
//     'Toyota Parts',
//     'Mango Chutney',
//     'Cinnamon Sticks'
//   ]);
//   const [showResults, setShowResults] = useState(false);
//   const [isSearching, setIsSearching] = useState(false);
//   const [dimensions, setDimensions] = useState(Dimensions.get('window'));

//   const { width: screenWidth } = dimensions;
//   const isTablet = screenWidth >= 768;

// // ✅ Fetch categories from API
// useEffect(() => {
//   fetchCategories();
// }, []);
// // ✅ Fetch brands from API
// useEffect(() => {
//   fetchBrands();
// }, []);

// const fetchCategories = async () => {
//   try {
//     setCategoriesLoading(true);
//     console.log('🚀 Fetching categories...');
//     const response = await GetAllCategories();
    
//     if (response?.data && Array.isArray(response.data)) {
//       const colors = ['#FF6B35', '#FFA500', '#4CAF50', '#E91E63', '#9C27B0', '#2196F3', '#FF5722', '#607D8B'];
      
//       const transformedCategories = response.data.slice(0, 8).map((category, index) => ({
//         id: category.categoryID?.toString() || (index + 1).toString(),
//         name: category.categoryName || 'Unknown Category',
//         icon: '📦',
//         productCount: category.productCount || 0,
//         color: colors[index % colors.length],
//         image: category.imageName 
//           ? `${IMAGES_URL}/products/${category.imageName}` 
//           : null,
//       }));
      
//       setCategories(transformedCategories);
//       console.log('✅ Categories fetched:', transformedCategories.length);
//     }
//   } catch (error) {
//     console.error('❌ Error fetching categories:', error);
//     setCategories([]);
//   } finally {
//     setCategoriesLoading(false);
//   }
// };
// // ✅ Fetch brands from API
// const fetchBrands = async () => {
//   try {
//     setBrandsLoading(true);
//     console.log('🚀 Fetching brands...');
//     const response = await GetAllProductBrands();
    
//     if (response?.data && Array.isArray(response.data)) {
//       const colors = ['#E31837', '#1B365D', '#4A90E2', '#9C27B0', '#FF6B35', '#4CAF50', '#FF5722', '#607D8B'];
      
//       const transformedBrands = response.data.slice(0, 8).map((brand, index) => ({
//         id: brand.brandID?.toString() || (index + 1).toString(),
//         name: brand.brandName || 'Unknown Brand',
//         logo: (brand.brandName || 'B').substring(0, 1).toUpperCase(),
//         productCount: brand.productCount || 0,
//         color: colors[index % colors.length],
//         image: brand.imageName 
//           ? `${IMAGES_URL}/products/${brand.imageName}` 
//           : null,
//       }));
      
//       setBrands(transformedBrands);
//       console.log('✅ Brands fetched:', transformedBrands.length);
//     }
//   } catch (error) {
//     console.error('❌ Error fetching brands:', error);
//     setBrands([]);
//   } finally {
//     setBrandsLoading(false);
//   }
// };



//   const allProducts = [
//     {
//       id: '1',
//       name: 'Toyota Parts Premium',
//       brand: 'Toyota',
//       category: 'Auto Parts',
//       price: '£45.99',
//       image: 'https://images.unsplash.com/photo-1486312338219-ce68e2c6b7c5?w=300&h=200&fit=crop',
//       description: 'High quality Toyota replacement parts'
//     },
//     {
//       id: '2',
//       name: 'Mango Chutney Organic',
//       brand: 'Heinrich',
//       category: 'Condiments',
//       price: '£8.99',
//       image: 'https://images.unsplash.com/photo-1506806732259-39c52d1d3365?w=300&h=200&fit=crop',
//       description: 'Organic mango chutney with natural ingredients'
//     },
//     {
//       id: '3',
//       name: 'Cinnamon Sticks Premium',
//       brand: 'Haorra',
//       category: 'Spices',
//       price: '£12.49',
//       image: 'https://images.unsplash.com/photo-1599819811279-d5ad9cccf838?w=300&h=200&fit=crop',
//       description: 'Premium quality Ceylon cinnamon sticks'
//     },
//     {
//       id: '4',
//       name: 'Pure Butter Ghee',
//       brand: 'Brand',
//       category: 'Dairy',
//       price: '£15.99',
//       image: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=300&h=200&fit=crop',
//       description: 'Pure clarified butter ghee for cooking'
//     },
//     {
//       id: '5',
//       name: 'Chia Peas Organic',
//       brand: 'NewBrand',
//       category: 'Health Foods',
//       price: '£9.99',
//       image: 'https://images.unsplash.com/photo-1586201375761-83865001e8c3?w=300&h=200&fit=crop',
//       description: 'Organic chia seeds rich in omega-3'
//     },
//     {
//       id: '6',
//       name: 'Crisp 99 Snacks',
//       brand: 'Heinrich',
//       category: 'Snacks',
//       price: '£3.99',
//       image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=300&h=200&fit=crop',
//       description: 'Crispy snacks with 99% less oil'
//     },
//     {
//       id: '7',
//       name: 'Curry Powder Blend',
//       brand: 'Haorra',
//       category: 'Spices',
//       price: '£7.49',
//       image: 'https://images.unsplash.com/photo-1596797038530-2c107229654b?w=300&h=200&fit=crop',
//       description: 'Authentic curry powder blend with 12 spices'
//     },
//     {
//       id: '8',
//       name: 'Buns Seeded',
//       brand: 'Americana',
//       category: 'Bakery',
//       price: '£9.49',
//       image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=300&h=200&fit=crop',
//       description: 'Fresh seeded burger buns, pack of 48'
//     }
//   ];



//   // const brands = [
//   //   {
//   //     id: '1',
//   //     name: 'Heinrich',
//   //     logo: 'H',
//   //     productCount: 20,
//   //     color: '#E31837'
//   //   },
//   //   {
//   //     id: '2',
//   //     name: 'Haorra',
//   //     logo: 'H',
//   //     productCount: 15,
//   //     color: '#1B365D'
//   //   },
//   //   {
//   //     id: '3',
//   //     name: 'Brand',
//   //     logo: '—',
//   //     productCount: 25,
//   //     color: '#4A90E2'
//   //   },
//   //   {
//   //     id: '4',
//   //     name: 'NewBrand',
//   //     logo: 'N',
//   //     productCount: 18,
//   //     color: '#9C27B0'
//   //   }
//   // ];

//   const handleSearch = (query) => {
//     setSearchQuery(query);
//     setIsSearching(true);

//     if (query.trim() === '') {
//       setSearchResults([]);
//       setShowResults(false);
//       setIsSearching(false);
//       return;
//     }

//     setTimeout(() => {
//       const filteredResults = allProducts.filter(product =>
//         product.name.toLowerCase().includes(query.toLowerCase()) ||
//         product.brand.toLowerCase().includes(query.toLowerCase()) ||
//         product.category.toLowerCase().includes(query.toLowerCase()) ||
//         product.description.toLowerCase().includes(query.toLowerCase())
//       );

//       setSearchResults(filteredResults);
//       setShowResults(true);
//       setIsSearching(false);
//     }, 300);
//   };

//   const handleSearchSubmit = () => {
//     if (searchQuery.trim() !== '') {
//       if (!recentSearches.includes(searchQuery.trim())) {
//         setRecentSearches(prev => [searchQuery.trim(), ...prev.slice(0, 4)]);
//       }
//     }
//   };

//   const handleRecentSearchTap = (searchTerm) => {
//     setSearchQuery(searchTerm);
//     handleSearch(searchTerm);
//   };

//   const handleTrendingTap = (searchTerm) => {
//     setSearchQuery(searchTerm);
//     handleSearch(searchTerm);
//   };

//   const clearSearch = () => {
//     setSearchQuery('');
//     setSearchResults([]);
//     setShowResults(false);
//   };

//   const navigateToProduct = (product) => {
//     if (navigation) {
//       navigation.navigate('SingleProduct', { product });
//     }
//   };

//   const currentStyles = isTablet ? tabletStyles : styles;
//   const iconSize = isTablet ? 24 : 20;

//   const renderSearchResult = ({ item }) => (
//     <TouchableOpacity 
//       style={currentStyles.searchResultItem}
//       onPress={() => navigateToProduct(item)}
//     >
//       <Image source={{ uri: item.image }} style={currentStyles.resultImage} />
//       <View style={currentStyles.resultInfo}>
//         <Text style={currentStyles.resultName} numberOfLines={1}>{item.name}</Text>
//         <Text style={currentStyles.resultBrand}>{item.brand}</Text>
//         <Text style={currentStyles.resultDescription} numberOfLines={2}>{item.description}</Text>
//         <Text style={currentStyles.resultPrice}>{item.price}</Text>
//       </View>
//     </TouchableOpacity>
//   );

//   const renderCategoryItem = ({ item }) => (
//     <TouchableOpacity 
//       style={currentStyles.horizontalCategoryItem}
//       onPress={() => {
//         setSearchQuery(item.name);
//         handleSearch(item.name);
//       }}
//     >
//       <View style={[currentStyles.categoryIcon, { backgroundColor: item.color }]}>
//         {item.image ? (
//           <Image 
//             source={{ uri: item.image }} 
//             style={{ width: '100%', height: '100%', borderRadius: 8 }}
//             resizeMode="cover"
//           />
//         ) : (
//           <Text style={currentStyles.categoryEmoji}>{item.icon}</Text>
//         )}
//       </View>
//       <View style={currentStyles.categoryTextContainer}>
//         <Text style={currentStyles.horizontalCategoryName}>{item.name}</Text>
//         <Text style={currentStyles.horizontalCategoryCount}>{item.productCount} Products</Text>
//       </View>
//     </TouchableOpacity>
//   );

//   const renderBrandItem = ({ item }) => (
//     <TouchableOpacity 
//       style={currentStyles.horizontalBrandItem}
//       onPress={() => {
//         setSearchQuery(item.name);
//         handleSearch(item.name);
//       }}
//     >
//       <View style={[currentStyles.brandLogo, { backgroundColor: item.color }]}>
//         {item.image ? (
//           <Image 
//             source={{ uri: item.image }} 
//             style={{ width: '100%', height: '100%', borderRadius: 8 }}
//             resizeMode="cover"
//           />
//         ) : (
//           <Text style={currentStyles.brandLogoText}>{item.logo}</Text>
//         )}
//       </View>
//       <View style={currentStyles.brandTextContainer}>
//         <Text style={currentStyles.horizontalBrandName}>{item.name}</Text>
//         <Text style={currentStyles.horizontalBrandCount}>{item.productCount} Products</Text>
//       </View>
//     </TouchableOpacity>
//   );

//   return (
//     <View style={currentStyles.container}>
//       <View style={currentStyles.searchContainer}>
//         <View style={currentStyles.searchInputContainer}>
//           <TextInput
//             style={currentStyles.searchInput}
//             placeholder=""
//             placeholderTextColor="#999"
//             value={searchQuery}
//             onChangeText={handleSearch}
//             onSubmitEditing={handleSearchSubmit}
//             returnKeyType="search"
//             autoCapitalize="none"
//             autoCorrect={false}
//           />
//           {searchQuery.length > 0 && (
//             <TouchableOpacity onPress={clearSearch} style={currentStyles.clearButton}>
//               <Icon name="close-circle" size={iconSize} color="#666" />
//             </TouchableOpacity>
//           )}
//         </View>
//       </View>

//       {showResults && (
//         <View style={currentStyles.searchResultsContainer}>
//           <View style={currentStyles.resultsHeader}>
//             <Text style={currentStyles.resultsCount}>
//               {searchResults.length} results for "{searchQuery}"
//             </Text>
//           </View>
//           <FlatList
//             data={searchResults}
//             renderItem={renderSearchResult}
//             keyExtractor={(item) => item.id}
//             showsVerticalScrollIndicator={false}
//             style={currentStyles.resultsList}
//           />
//         </View>
//       )}

//       {!showResults && (
//         <ScrollView style={currentStyles.scrollContent} showsVerticalScrollIndicator={false}>
//           {recentSearches.length > 0 && (
//             <View style={currentStyles.section}>
//               <View style={currentStyles.sectionHeader}>
//                 <Text style={currentStyles.sectionTitle}>Recent Searches</Text>
//                 <TouchableOpacity onPress={() => setRecentSearches([])}>
//                   <Text style={currentStyles.clearAllText}>Clear All</Text>
//                 </TouchableOpacity>
//               </View>
//               <View style={currentStyles.recentSearchesContainer}>
//                 {recentSearches.map((search, index) => (
//                   <TouchableOpacity
//                     key={index}
//                     style={currentStyles.recentSearchItem}
//                     onPress={() => handleRecentSearchTap(search)}
//                   >
//                     <Icon name="time-outline" size={isTablet ? 20 : 16} color="#666" />
//                     <Text style={currentStyles.recentSearchText}>{search}</Text>
//                   </TouchableOpacity>
//                 ))}
//               </View>
//             </View>
//           )}

//           <View style={currentStyles.section}>
//             <Text style={currentStyles.sectionTitle}>Trending Products</Text>
//             <View style={currentStyles.trendingGrid}>
//               <TouchableOpacity 
//                 style={currentStyles.trendingItem}
//                 onPress={() => handleTrendingTap('Toyota Parts')}
//               >
//                 <Text style={currentStyles.trendingText}>Toyota Parts</Text>
//               </TouchableOpacity>
//               <TouchableOpacity 
//                 style={currentStyles.trendingItem}
//                 onPress={() => handleTrendingTap('Mango Chutney')}
//               >
//                 <Text style={currentStyles.trendingText}>Mango Chutney</Text>
//               </TouchableOpacity>
//               <TouchableOpacity 
//                 style={currentStyles.trendingItem}
//                 onPress={() => handleTrendingTap('Cinnamon Sticks')}
//               >
//                 <Text style={currentStyles.trendingText}>Cinnamon Sticks</Text>
//               </TouchableOpacity>
//               <TouchableOpacity 
//                 style={currentStyles.trendingItem}
//                 onPress={() => handleTrendingTap('Pure Butter Ghee')}
//               >
//                 <Text style={currentStyles.trendingText}>Pure Butter Ghee</Text>
//               </TouchableOpacity>
//               <TouchableOpacity 
//                 style={currentStyles.trendingItem}
//                 onPress={() => handleTrendingTap('Chia Peas')}
//               >
//                 <Text style={currentStyles.trendingText}>Chia Peas</Text>
//               </TouchableOpacity>
//               <TouchableOpacity 
//                 style={currentStyles.trendingItem}
//                 onPress={() => handleTrendingTap('Crisp 99')}
//               >
//                 <Text style={currentStyles.trendingText}>Crisp 99</Text>
//               </TouchableOpacity>
//               <TouchableOpacity 
//                 style={currentStyles.trendingItem}
//                 onPress={() => handleTrendingTap('Curry Powder')}
//               >
//                 <Text style={currentStyles.trendingText}>Curry Powder</Text>
//               </TouchableOpacity>
//             </View>
//           </View>

//           <View style={currentStyles.section}>
//             <View style={currentStyles.sectionHeader}>
//               <Text style={currentStyles.sectionTitle}>Categories</Text>
//               <TouchableOpacity onPress={() => navigation.navigate('Categories')}>
//                 <Text style={currentStyles.viewAllText}>View All</Text>
//               </TouchableOpacity>
//             </View>
//             {categoriesLoading ? (
//               <View style={{ padding: 20, alignItems: 'center' }}>
//                 <ActivityIndicator size="small" color="#A7C257" />
//                 <Text style={{ marginTop: 10, color: '#666', fontSize: 12 }}>Loading categories...</Text>
//               </View>
//             ) : categories.length === 0 ? (
//               <View style={{ padding: 20, alignItems: 'center' }}>
//                 <Text style={{ color: '#666', fontSize: 14 }}>No categories available</Text>
//               </View>
//             ) : (
//               <FlatList
//                 data={categories}
//                 renderItem={renderCategoryItem}
//                 keyExtractor={(item) => item.id}
//                 horizontal
//                 showsHorizontalScrollIndicator={false}
//                 contentContainerStyle={currentStyles.productsContainer}
//               />
//             )}
//           </View>

//           <View style={currentStyles.section}>
//             <View style={currentStyles.sectionHeader}>
//               <Text style={currentStyles.sectionTitle}>Brands</Text>
//               <TouchableOpacity onPress={() => navigation.navigate('Brands')} >
//                 <Text style={currentStyles.viewAllText}>View All</Text>
//               </TouchableOpacity>
//             </View>
//             {brandsLoading ? (
//               <View style={{ padding: 20, alignItems: 'center' }}>
//                 <ActivityIndicator size="small" color="#A7C257" />
//                 <Text style={{ marginTop: 10, color: '#666', fontSize: 12 }}>Loading brands...</Text>
//               </View>
//             ) : brands.length === 0 ? (
//               <View style={{ padding: 20, alignItems: 'center' }}>
//                 <Text style={{ color: '#666', fontSize: 14 }}>No brands available</Text>
//               </View>
//             ) : (
//               <FlatList
//                 data={brands}
//                 renderItem={renderBrandItem}
//                 keyExtractor={(item) => item.id}
//                 horizontal
//                 showsHorizontalScrollIndicator={false}
//                 contentContainerStyle={currentStyles.productsContainer}
//               />
//             )}
//           </View>
//         </ScrollView>
//       )}

//       {isSearching && (
//         <View style={currentStyles.loadingContainer}>
//           <Text style={currentStyles.loadingText}>Searching...</Text>
//         </View>
//       )}
//     </View>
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
//   searchContainer: {
//     paddingHorizontal: 16,
//     paddingTop: 20,
//     paddingBottom: 10,
//     backgroundColor: '#F5F5F5',
//   },
//   searchInputContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: 'white',
//     borderRadius: 20,
//     paddingHorizontal: 16,
//     borderWidth: 1,
//     borderColor: '#E0E0E0',
//   },
//   searchInput: {
//     flex: 1,
//     paddingVertical: 8,
//     fontSize: 16,
//     color: '#333',
//   },
//   clearButton: {
//     padding: 4,
//   },
//   scrollContent: {
//     flex: 1,
//     paddingHorizontal: 16,
//   },
//   section: {
//     marginBottom: 10,
//   },
//   sectionHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginBottom: 16,
//   },
//   sectionTitle: {
//     fontSize: 16,
//     fontWeight: '700',
//     color: 'black',
//     marginTop: 2
//   },
//   viewAllText: {
//     color: '#7E7E7E',
//     fontSize: 14,
//     fontWeight: '500',
//   },
//   clearAllText: {
//     color: '#666',
//     fontSize: 14,
//     fontWeight: '500',
//   },
//   recentSearchesContainer: {
//     gap: 8,
//   },
//   recentSearchItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: 'white',
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: '#E0E0E0',
//   },
//   recentSearchText: {
//     marginLeft: 8,
//     fontSize: 14,
//     color: '#333',
//   },
//   searchResultsContainer: {
//     flex: 1,
//     backgroundColor: '#F5F5F5',
//   },
//   resultsHeader: {
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     backgroundColor: 'white',
//     borderBottomWidth: 1,
//     borderBottomColor: '#E0E0E0',
//   },
//   resultsCount: {
//     fontSize: 14,
//     color: '#666',
//     fontWeight: '500',
//   },
//   resultsList: {
//     flex: 1,
//   },
//   searchResultItem: {
//     flexDirection: 'row',
//     backgroundColor: 'white',
//     padding: 12,
//     marginHorizontal: 16,
//     marginVertical: 4,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: '#E0E0E0',
//   },
//   resultImage: {
//     width: 60,
//     height: 60,
//     borderRadius: 8,
//     marginRight: 12,
//   },
//   resultInfo: {
//     flex: 1,
//     justifyContent: 'space-between',
//   },
//   resultName: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: '#333',
//     marginBottom: 2,
//   },
//   resultBrand: {
//     fontSize: 12,
//     color: '#666',
//     marginBottom: 2,
//   },
//   resultDescription: {
//     fontSize: 12,
//     color: '#666',
//     lineHeight: 16,
//     marginBottom: 4,
//   },
//   resultPrice: {
//     fontSize: 16,
//     fontWeight: 'bold',
//     color: '#4CAF50',
//   },
//   loadingContainer: {
//     padding: 20,
//     alignItems: 'center',
//   },
//   loadingText: {
//     fontSize: 14,
//     color: '#666',
//   },
//   trendingGrid: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     gap: 8,
//     marginTop: 8
//   },
//   trendingItem: {
//     backgroundColor: 'white',
//     paddingHorizontal: 12,
//     paddingVertical: 6,
//     borderRadius: 16,
//     marginRight: 1,
//     borderWidth: 1,
//     borderColor: '#E0E0E0',
//   },
//   trendingText: {
//     fontSize: 14,
//     color: '#333',
//   },
//   horizontalCategoryItem: {
//     backgroundColor: '#fff',
//     borderRadius: 30,
//     padding: 6,
//     width: 175,
//     flexDirection: 'row',
//     height: 'auto',
//     marginRight: 12,
//     alignItems: 'center',
//   },
//   categoryIcon: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginRight: 10,
//   },
//   categoryEmoji: {
//     fontSize: 18,
//   },
//   categoryTextContainer: {
//     flex: 1,
//   },
//   horizontalCategoryName: {
//     fontSize: 12,
//     fontWeight: '600',
//     color: '#333',
//     marginBottom: 3,
//   },
//   horizontalCategoryCount: {
//     fontSize: 10,
//     color: '#666',
//   },
//   horizontalBrandItem: {
//     backgroundColor: '#fff',
//     borderRadius: 30,
//     padding: 6,
//     width: 175,
//     flexDirection: 'row',
//     height: 'auto',
//     marginRight: 12,
//     alignItems: 'center',
//   },
//   brandLogo: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginRight: 10,
//   },
//   brandLogoText: {
//     color: '#fff',
//     fontSize: 14,
//     fontWeight: '700',
//   },
//   brandTextContainer: {
//     flex: 1,
//   },
//   horizontalBrandName: {
//     fontSize: 12,
//     fontWeight: '600',
//     color: '#333',
//     marginBottom: 3,
//   },
//   horizontalBrandCount: {
//     fontSize: 10,
//     color: '#666',
//   },
//   contentContainer: { 
//     flex: 1 
//   },
//   productsContainer: { 
//     paddingLeft: 10, 
//     paddingRight: 10, 
//     paddingBottom: 20 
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
//   searchContainer: {
//     paddingHorizontal: 40,
//     paddingTop: 30,
//     paddingBottom: 20,
//     backgroundColor: '#F5F5F5',
//   },
//   searchInputContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: 'white',
//     borderRadius: 25,
//     paddingHorizontal: 24,
//     borderWidth: 1,
//     borderColor: '#E0E0E0',
//     maxWidth: 800,
//     alignSelf: 'center',
//     width: '100%',
//   },
//   searchInput: {
//     flex: 1,
//     paddingVertical: 14,
//     fontSize: 20,
//     color: '#333',
//   },
//   clearButton: {
//     padding: 8,
//   },
//   scrollContent: {
//     flex: 1,
//     paddingHorizontal: 40,
//     maxWidth: 1200,
//     alignSelf: 'center',
//     width: '100%',
//   },
//   section: {
//     marginBottom: 30,
//   },
//   sectionHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginBottom: 20,
//   },
//   sectionTitle: {
//     fontSize: 24,
//     fontWeight: '700',
//     color: 'black',
//     marginTop: 4
//   },
//   viewAllText: {
//     color: '#7E7E7E',
//     fontSize: 21,
//     fontWeight: '600',
//   },
//   clearAllText: {
//     color: '#666',
//     fontSize: 20,
//     fontWeight: '600',
//   },
//   recentSearchesContainer: {
//     gap: 12,
//   },
//   recentSearchItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: 'white',
//     paddingHorizontal: 20,
//     paddingVertical: 16,
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: '#E0E0E0',
//   },
//   recentSearchText: {
//     marginLeft: 12,
//     fontSize: 20,
//     color: '#333',
//   },
//   searchResultsContainer: {
//     flex: 1,
//     backgroundColor: '#F5F5F5',
//   },
//   resultsHeader: {
//     paddingHorizontal: 40,
//     paddingVertical: 20,
//     backgroundColor: 'white',
//     borderBottomWidth: 1,
//     borderBottomColor: '#E0E0E0',
//   },
//   resultsCount: {
//     fontSize: 18,
//     color: '#666',
//     fontWeight: '600',
//   },
//   resultsList: {
//     flex: 1,
//   },
//   searchResultItem: {
//     flexDirection: 'row',
//     backgroundColor: 'white',
//     padding: 20,
//     marginHorizontal: 40,
//     marginVertical: 8,
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: '#E0E0E0',
//   },
//   resultImage: {
//     width: 100,
//     height: 100,
//     borderRadius: 12,
//     marginRight: 20,
//   },
//   resultInfo: {
//     flex: 1,
//     justifyContent: 'space-between',
//   },
//   resultName: {
//     fontSize: 22,
//     fontWeight: '600',
//     color: '#333',
//     marginBottom: 4,
//   },
//   resultBrand: {
//     fontSize: 16,
//     color: '#666',
//     marginBottom: 4,
//   },
//   resultDescription: {
//     fontSize: 16,
//     color: '#666',
//     lineHeight: 22,
//     marginBottom: 8,
//   },
//   resultPrice: {
//     fontSize: 24,
//     fontWeight: 'bold',
//     color: '#4CAF50',
//   },
//   loadingContainer: {
//     padding: 30,
//     alignItems: 'center',
//   },
//   loadingText: {
//     fontSize: 18,
//     color: '#666',
//   },
//   trendingGrid: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     gap: 12,
//     marginTop: 12
//   },
//   trendingItem: {
//     backgroundColor: 'white',
//     paddingHorizontal: 18,
//     paddingVertical: 10,
//     borderRadius: 20,
//     marginRight: 2,
//     borderWidth: 1,
//     borderColor: '#E0E0E0',
//   },
//   trendingText: {
//     fontSize: 20,
//     color: '#333',
//   },
//   horizontalCategoryItem: {
//     backgroundColor: '#fff',
//     borderRadius: 35,
//     padding: 10,
//     width: 250,
//     flexDirection: 'row',
//     height: 'auto',
//     marginRight: 16,
//     alignItems: 'center',
//   },
//   categoryIcon: {
//     width: 60,
//     height: 60,
//     borderRadius: 30,
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginRight: 14,
//   },
//   categoryEmoji: {
//     fontSize: 28,
//   },
//   categoryTextContainer: {
//     flex: 1,
//   },
//   horizontalCategoryName: {
//     fontSize: 22,
//     fontWeight: '600',
//     color: '#333',
//     marginBottom: 4,
//   },
//   horizontalCategoryCount: {
//     fontSize: 17,
//     color: '#666',
//   },
//   horizontalBrandItem: {
//     backgroundColor: '#fff',
//     borderRadius: 35,
//     padding: 10,
//     width: 250,
//     flexDirection: 'row',
//     height: 'auto',
//     marginRight: 16,
//     alignItems: 'center',
//   },
//   brandLogo: {
//     width: 60,
//     height: 60,
//     borderRadius: 30,
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginRight: 14,
//   },
//   brandLogoText: {
//     color: '#fff',
//     fontSize: 22,
//     fontWeight: '700',
//   },
//   brandTextContainer: {
//     flex: 1,
//   },
//   horizontalBrandName: {
//     fontSize: 22,
//     fontWeight: '600',
//     color: '#333',
//     marginBottom: 4,
//   },
//   horizontalBrandCount: {
//     fontSize: 17,
//     color: '#666',
//   },
//   contentContainer: { 
//     flex: 1 
//   },
//   productsContainer: { 
//     paddingLeft: 20, 
//     paddingRight: 20, 
//     paddingBottom: 30 
//   },
// });

// export default Search;









// import React, { useState, useEffect } from 'react';
// import {
//   View,
//   Text,
//   TextInput,
//   ScrollView,
//   TouchableOpacity,
//   StyleSheet,
//   FlatList,
//   Image,
//   Dimensions,
//   Alert,
// } from 'react-native';
// import Icon from 'react-native-vector-icons/Ionicons';
// import { ActivityIndicator } from 'react-native';
// import { GetAllCategories } from '../../api/Product-categories.js';
// import { GetAllProductBrands } from '../../api/Allproductbrand.js';
// import { IMAGES_URL } from '../../constant/constant';
// const {width: deviceWidth, height: deviceHeight} = Dimensions.get('window');
// const baseWidth = 375; // Base width for standard scaling (iPhone 6/7/8)
// const baseHeight = 667; // Base height for standard scaling (iPhone 6/7/8)
// const scaleWidth = deviceWidth / baseWidth;
// const scaleHeight = deviceHeight / baseHeight;
// const scale = Math.min(scaleWidth, scaleHeight); // Use the smaller scale for better proportionality
// const Search = ({ navigation }) => {
//   const [searchQuery, setSearchQuery] = useState('');
//   const [searchResults, setSearchResults] = useState([]);
//   const [categories, setCategories] = useState([]); // ✅ NEW
//   const [categoriesLoading, setCategoriesLoading] = useState(true); // ✅ NEW
//   const [brands, setBrands] = useState([]); // ✅ NEW
//   const [brandsLoading, setBrandsLoading] = useState(true); // ✅ NEW
//   const [recentSearches, setRecentSearches] = useState([
//     'Toyota Parts',
//     'Mango Chutney',
//     'Cinnamon Sticks'
//   ]);
//   const [showResults, setShowResults] = useState(false);
//   const [isSearching, setIsSearching] = useState(false);
//   const [dimensions, setDimensions] = useState(Dimensions.get('window'));

//   const { width: screenWidth } = dimensions;
//   const isTablet = screenWidth >= 768;

// // ✅ Fetch categories from API
// useEffect(() => {
//   fetchCategories();
// }, []);
// // ✅ Fetch brands from API
// useEffect(() => {
//   fetchBrands();
// }, []);

// const fetchCategories = async () => {
//   try {
//     setCategoriesLoading(true);
//     console.log('🚀 Fetching categories...');
//     const response = await GetAllCategories();
    
//     if (response?.data && Array.isArray(response.data)) {
//       const colors = ['#FF6B35', '#FFA500', '#4CAF50', '#E91E63', '#9C27B0', '#2196F3', '#FF5722', '#607D8B'];
      
//       const transformedCategories = response.data.slice(0, 8).map((category, index) => ({
//         id: category.categoryID?.toString() || (index + 1).toString(),
//         name: category.categoryName || 'Unknown Category',
//         icon: '📦',
//         productCount: category.productCount || 0,
//         color: colors[index % colors.length],
//         image: category.imageName 
//           ? `${IMAGES_URL}/products/${category.imageName}` 
//           : null,
//       }));
      
//       setCategories(transformedCategories);
//       console.log('✅ Categories fetched:', transformedCategories.length);
//     }
//   } catch (error) {
//     console.error('❌ Error fetching categories:', error);
//     setCategories([]);
//   } finally {
//     setCategoriesLoading(false);
//   }
// };
// // ✅ Fetch brands from API
// const fetchBrands = async () => {
//   try {
//     setBrandsLoading(true);
//     console.log('🚀 Fetching brands...');
//     const response = await GetAllProductBrands();
    
//     if (response?.data && Array.isArray(response.data)) {
//       const colors = ['#E31837', '#1B365D', '#4A90E2', '#9C27B0', '#FF6B35', '#4CAF50', '#FF5722', '#607D8B'];
      
//       const transformedBrands = response.data.slice(0, 8).map((brand, index) => ({
//         id: brand.brandID?.toString() || (index + 1).toString(),
//         name: brand.brandName || 'Unknown Brand',
//         logo: (brand.brandName || 'B').substring(0, 1).toUpperCase(),
//         productCount: brand.productCount || 0,
//         color: colors[index % colors.length],
//         image: brand.imageName 
//           ? `${IMAGES_URL}/products/${brand.imageName}` 
//           : null,
//       }));
      
//       setBrands(transformedBrands);
//       console.log('✅ Brands fetched:', transformedBrands.length);
//     }
//   } catch (error) {
//     console.error('❌ Error fetching brands:', error);
//     setBrands([]);
//   } finally {
//     setBrandsLoading(false);
//   }
// };

// const handleViewAllCategories = async () => {
//   try {
//     console.log('🚀 Fetching all categories...');
//     const response = await GetAllCategories();
//     console.log('✅ Categories fetched:', response?.data);
    
//     navigation.navigate('Categories', { 
//       categories: response?.data || [] 
//     });
//   } catch (error) {
//     console.error('❌ Error fetching categories:', error);
//     Alert.alert('Error', 'Failed to fetch categories. Please try again later.');
//   }
// };

// // ✅ Handle View All Brands
// const handleViewAllBrands = async () => {
//   try {
//     console.log('🚀 Fetching all brands...');
//     const response = await GetAllProductBrands();
//     console.log('✅ Brands fetched:', response?.data);
    
//     navigation.navigate('Brands', { 
//       brands: response?.data || [] 
//     });
//   } catch (error) {
//     console.error('❌ Error fetching brands:', error);
//     Alert.alert('Error', 'Failed to fetch brands. Please try again later.');
//   }
// };

//   const allProducts = [
//     {
//       id: '1',
//       name: 'Toyota Parts Premium',
//       brand: 'Toyota',
//       category: 'Auto Parts',
//       price: '£45.99',
//       image: 'https://images.unsplash.com/photo-1486312338219-ce68e2c6b7c5?w=300&h=200&fit=crop',
//       description: 'High quality Toyota replacement parts'
//     },
//     {
//       id: '2',
//       name: 'Mango Chutney Organic',
//       brand: 'Heinrich',
//       category: 'Condiments',
//       price: '£8.99',
//       image: 'https://images.unsplash.com/photo-1506806732259-39c52d1d3365?w=300&h=200&fit=crop',
//       description: 'Organic mango chutney with natural ingredients'
//     },
//     {
//       id: '3',
//       name: 'Cinnamon Sticks Premium',
//       brand: 'Haorra',
//       category: 'Spices',
//       price: '£12.49',
//       image: 'https://images.unsplash.com/photo-1599819811279-d5ad9cccf838?w=300&h=200&fit=crop',
//       description: 'Premium quality Ceylon cinnamon sticks'
//     },
//     {
//       id: '4',
//       name: 'Pure Butter Ghee',
//       brand: 'Brand',
//       category: 'Dairy',
//       price: '£15.99',
//       image: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=300&h=200&fit=crop',
//       description: 'Pure clarified butter ghee for cooking'
//     },
//     {
//       id: '5',
//       name: 'Chia Peas Organic',
//       brand: 'NewBrand',
//       category: 'Health Foods',
//       price: '£9.99',
//       image: 'https://images.unsplash.com/photo-1586201375761-83865001e8c3?w=300&h=200&fit=crop',
//       description: 'Organic chia seeds rich in omega-3'
//     },
//     {
//       id: '6',
//       name: 'Crisp 99 Snacks',
//       brand: 'Heinrich',
//       category: 'Snacks',
//       price: '£3.99',
//       image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=300&h=200&fit=crop',
//       description: 'Crispy snacks with 99% less oil'
//     },
//     {
//       id: '7',
//       name: 'Curry Powder Blend',
//       brand: 'Haorra',
//       category: 'Spices',
//       price: '£7.49',
//       image: 'https://images.unsplash.com/photo-1596797038530-2c107229654b?w=300&h=200&fit=crop',
//       description: 'Authentic curry powder blend with 12 spices'
//     },
//     {
//       id: '8',
//       name: 'Buns Seeded',
//       brand: 'Americana',
//       category: 'Bakery',
//       price: '£9.49',
//       image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=300&h=200&fit=crop',
//       description: 'Fresh seeded burger buns, pack of 48'
//     }
//   ];



//   // const brands = [
//   //   {
//   //     id: '1',
//   //     name: 'Heinrich',
//   //     logo: 'H',
//   //     productCount: 20,
//   //     color: '#E31837'
//   //   },
//   //   {
//   //     id: '2',
//   //     name: 'Haorra',
//   //     logo: 'H',
//   //     productCount: 15,
//   //     color: '#1B365D'
//   //   },
//   //   {
//   //     id: '3',
//   //     name: 'Brand',
//   //     logo: '—',
//   //     productCount: 25,
//   //     color: '#4A90E2'
//   //   },
//   //   {
//   //     id: '4',
//   //     name: 'NewBrand',
//   //     logo: 'N',
//   //     productCount: 18,
//   //     color: '#9C27B0'
//   //   }
//   // ];

//   const handleSearch = (query) => {
//     setSearchQuery(query);
//     setIsSearching(true);

//     if (query.trim() === '') {
//       setSearchResults([]);
//       setShowResults(false);
//       setIsSearching(false);
//       return;
//     }

//     setTimeout(() => {
//       const filteredResults = allProducts.filter(product =>
//         product.name.toLowerCase().includes(query.toLowerCase()) ||
//         product.brand.toLowerCase().includes(query.toLowerCase()) ||
//         product.category.toLowerCase().includes(query.toLowerCase()) ||
//         product.description.toLowerCase().includes(query.toLowerCase())
//       );

//       setSearchResults(filteredResults);
//       setShowResults(true);
//       setIsSearching(false);
//     }, 300);
//   };

//   const handleSearchSubmit = () => {
//     if (searchQuery.trim() !== '') {
//       if (!recentSearches.includes(searchQuery.trim())) {
//         setRecentSearches(prev => [searchQuery.trim(), ...prev.slice(0, 4)]);
//       }
//     }
//   };

//   const handleRecentSearchTap = (searchTerm) => {
//     setSearchQuery(searchTerm);
//     handleSearch(searchTerm);
//   };

//   const handleTrendingTap = (searchTerm) => {
//     setSearchQuery(searchTerm);
//     handleSearch(searchTerm);
//   };

//   const clearSearch = () => {
//     setSearchQuery('');
//     setSearchResults([]);
//     setShowResults(false);
//   };

//   const navigateToProduct = (product) => {
//     if (navigation) {
//       navigation.navigate('SingleProduct', { product });
//     }
//   };

//   const currentStyles = isTablet ? tabletStyles : styles;
//   const iconSize = isTablet ? 24 : 20;

//   const renderSearchResult = ({ item }) => (
//     <TouchableOpacity 
//       style={currentStyles.searchResultItem}
//       onPress={() => navigateToProduct(item)}
//     >
//       <Image source={{ uri: item.image }} style={currentStyles.resultImage} />
//       <View style={currentStyles.resultInfo}>
//         <Text style={currentStyles.resultName} numberOfLines={1}>{item.name}</Text>
//         <Text style={currentStyles.resultBrand}>{item.brand}</Text>
//         <Text style={currentStyles.resultDescription} numberOfLines={2}>{item.description}</Text>
//         <Text style={currentStyles.resultPrice}>{item.price}</Text>
//       </View>
//     </TouchableOpacity>
//   );

//   const renderCategoryItem = ({ item }) => (
//     <TouchableOpacity 
//       style={currentStyles.horizontalCategoryItem}
//       onPress={() => {
//         setSearchQuery(item.name);
//         handleSearch(item.name);
//       }}
//     >
//       <View style={[currentStyles.categoryIcon, { backgroundColor: item.color }]}>
//         {item.image ? (
//           <Image 
//             source={{ uri: item.image }} 
//             style={{ width: '100%', height: '100%', borderRadius: 8 }}
//             resizeMode="cover"
//           />
//         ) : (
//           <Text style={currentStyles.categoryEmoji}>{item.icon}</Text>
//         )}
//       </View>
//       <View style={currentStyles.categoryTextContainer}>
//         <Text style={currentStyles.horizontalCategoryName}>{item.name}</Text>
//         <Text style={currentStyles.horizontalCategoryCount}>{item.productCount} Products</Text>
//       </View>
//     </TouchableOpacity>
//   );

//   const renderBrandItem = ({ item }) => (
//     <TouchableOpacity 
//       style={currentStyles.horizontalBrandItem}
//       onPress={() => {
//         setSearchQuery(item.name);
//         handleSearch(item.name);
//       }}
//     >
//       <View style={[currentStyles.brandLogo, { backgroundColor: item.color }]}>
//         {item.image ? (
//           <Image 
//             source={{ uri: item.image }} 
//             style={{ width: '100%', height: '100%', borderRadius: 8 }}
//             resizeMode="cover"
//           />
//         ) : (
//           <Text style={currentStyles.brandLogoText}>{item.logo}</Text>
//         )}
//       </View>
//       <View style={currentStyles.brandTextContainer}>
//         <Text style={currentStyles.horizontalBrandName}>{item.name}</Text>
//         <Text style={currentStyles.horizontalBrandCount}>{item.productCount} Products</Text>
//       </View>
//     </TouchableOpacity>
//   );

//   return (
//     <View style={currentStyles.container}>
//       <View style={currentStyles.searchContainer}>
//         <View style={currentStyles.searchInputContainer}>
//           <TextInput
//             style={currentStyles.searchInput}
//             placeholder=""
//             placeholderTextColor="#999"
//             value={searchQuery}
//             onChangeText={handleSearch}
//             onSubmitEditing={handleSearchSubmit}
//             returnKeyType="search"
//             autoCapitalize="none"
//             autoCorrect={false}
//           />
//           {searchQuery.length > 0 && (
//             <TouchableOpacity onPress={clearSearch} style={currentStyles.clearButton}>
//               <Icon name="close-circle" size={iconSize} color="#666" />
//             </TouchableOpacity>
//           )}
//         </View>
//       </View>

//       {showResults && (
//         <View style={currentStyles.searchResultsContainer}>
//           <View style={currentStyles.resultsHeader}>
//             <Text style={currentStyles.resultsCount}>
//               {searchResults.length} results for "{searchQuery}"
//             </Text>
//           </View>
//           <FlatList
//             data={searchResults}
//             renderItem={renderSearchResult}
//             keyExtractor={(item) => item.id}
//             showsVerticalScrollIndicator={false}
//             style={currentStyles.resultsList}
//           />
//         </View>
//       )}

//       {!showResults && (
//         <ScrollView style={currentStyles.scrollContent} showsVerticalScrollIndicator={false}>
//           {recentSearches.length > 0 && (
//             <View style={currentStyles.section}>
//               <View style={currentStyles.sectionHeader}>
//                 <Text style={currentStyles.sectionTitle}>Recent Searches</Text>
//                 <TouchableOpacity onPress={() => setRecentSearches([])}>
//                   <Text style={currentStyles.clearAllText}>Clear All</Text>
//                 </TouchableOpacity>
//               </View>
//               <View style={currentStyles.recentSearchesContainer}>
//                 {recentSearches.map((search, index) => (
//                   <TouchableOpacity
//                     key={index}
//                     style={currentStyles.recentSearchItem}
//                     onPress={() => handleRecentSearchTap(search)}
//                   >
//                     <Icon name="time-outline" size={isTablet ? 20 : 16} color="#666" />
//                     <Text style={currentStyles.recentSearchText}>{search}</Text>
//                   </TouchableOpacity>
//                 ))}
//               </View>
//             </View>
//           )}

//           <View style={currentStyles.section}>
//             <Text style={currentStyles.sectionTitle}>Trending Products</Text>
//             <View style={currentStyles.trendingGrid}>
//               <TouchableOpacity 
//                 style={currentStyles.trendingItem}
//                 onPress={() => handleTrendingTap('Toyota Parts')}
//               >
//                 <Text style={currentStyles.trendingText}>Toyota Parts</Text>
//               </TouchableOpacity>
//               <TouchableOpacity 
//                 style={currentStyles.trendingItem}
//                 onPress={() => handleTrendingTap('Mango Chutney')}
//               >
//                 <Text style={currentStyles.trendingText}>Mango Chutney</Text>
//               </TouchableOpacity>
//               <TouchableOpacity 
//                 style={currentStyles.trendingItem}
//                 onPress={() => handleTrendingTap('Cinnamon Sticks')}
//               >
//                 <Text style={currentStyles.trendingText}>Cinnamon Sticks</Text>
//               </TouchableOpacity>
//               <TouchableOpacity 
//                 style={currentStyles.trendingItem}
//                 onPress={() => handleTrendingTap('Pure Butter Ghee')}
//               >
//                 <Text style={currentStyles.trendingText}>Pure Butter Ghee</Text>
//               </TouchableOpacity>
//               <TouchableOpacity 
//                 style={currentStyles.trendingItem}
//                 onPress={() => handleTrendingTap('Chia Peas')}
//               >
//                 <Text style={currentStyles.trendingText}>Chia Peas</Text>
//               </TouchableOpacity>
//               <TouchableOpacity 
//                 style={currentStyles.trendingItem}
//                 onPress={() => handleTrendingTap('Crisp 99')}
//               >
//                 <Text style={currentStyles.trendingText}>Crisp 99</Text>
//               </TouchableOpacity>
//               <TouchableOpacity 
//                 style={currentStyles.trendingItem}
//                 onPress={() => handleTrendingTap('Curry Powder')}
//               >
//                 <Text style={currentStyles.trendingText}>Curry Powder</Text>
//               </TouchableOpacity>
//             </View>
//           </View>

//           <View style={currentStyles.section}>
//             <View style={currentStyles.sectionHeader}>
//               <Text style={currentStyles.sectionTitle}>Categories</Text>
//               <TouchableOpacity onPress={handleViewAllCategories} activeOpacity={0.7}>
//   <Text style={currentStyles.viewAllText}>View All</Text>
// </TouchableOpacity>
//             </View>
//             {categoriesLoading ? (
//               <View style={{ padding: 20, alignItems: 'center' }}>
//                 <ActivityIndicator size="small" color="#A7C257" />
//                 <Text style={{ marginTop: 10, color: '#666', fontSize: 12 }}>Loading categories...</Text>
//               </View>
//             ) : categories.length === 0 ? (
//               <View style={{ padding: 20, alignItems: 'center' }}>
//                 <Text style={{ color: '#666', fontSize: 14 }}>No categories available</Text>
//               </View>
//             ) : (
//               <FlatList
//                 data={categories}
//                 renderItem={renderCategoryItem}
//                 keyExtractor={(item) => item.id}
//                 horizontal
//                 showsHorizontalScrollIndicator={false}
//                 contentContainerStyle={currentStyles.productsContainer}
//               />
//             )}
//           </View>

//           <View style={currentStyles.section}>
//             <View style={currentStyles.sectionHeader}>
//               <Text style={currentStyles.sectionTitle}>Brands</Text>
//             <TouchableOpacity onPress={handleViewAllBrands} activeOpacity={0.7}>
//   <Text style={currentStyles.viewAllText}>View All</Text>
// </TouchableOpacity>
//             </View>
//             {brandsLoading ? (
//               <View style={{ padding: 20, alignItems: 'center' }}>
//                 <ActivityIndicator size="small" color="#A7C257" />
//                 <Text style={{ marginTop: 10, color: '#666', fontSize: 12 }}>Loading brands...</Text>
//               </View>
//             ) : brands.length === 0 ? (
//               <View style={{ padding: 20, alignItems: 'center' }}>
//                 <Text style={{ color: '#666', fontSize: 14 }}>No brands available</Text>
//               </View>
//             ) : (
//               <FlatList
//                 data={brands}
//                 renderItem={renderBrandItem}
//                 keyExtractor={(item) => item.id}
//                 horizontal
//                 showsHorizontalScrollIndicator={false}
//                 contentContainerStyle={currentStyles.productsContainer}
//               />
//             )}
//           </View>
//         </ScrollView>
//       )}

//       {isSearching && (
//         <View style={currentStyles.loadingContainer}>
//           <Text style={currentStyles.loadingText}>Searching...</Text>
//         </View>
//       )}
//     </View>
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
//   searchContainer: {
//     paddingHorizontal: 16,
//     paddingTop: 20,
//     paddingBottom: 10,
//     backgroundColor: '#F5F5F5',
//   },
//   searchInputContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: 'white',
//     borderRadius: 20,
//     paddingHorizontal: 16,
//     borderWidth: 1,
//     borderColor: '#E0E0E0',
//   },
//   searchInput: {
//     flex: 1,
//     paddingVertical: 8,
//     fontSize: 16,
//     color: '#333',
//   },
//   clearButton: {
//     padding: 4,
//   },
//   scrollContent: {
//     flex: 1,
//     paddingHorizontal: 16,
//   },
//   section: {
//     marginBottom: 10,
//   },
//   sectionHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginBottom: 16,
//   },
//   sectionTitle: {
//     fontSize: 16,
//     fontWeight: '700',
//     color: 'black',
//     marginTop: 2
//   },
//   viewAllText: {
//     color: '#7E7E7E',
//     fontSize: 14,
//     fontWeight: '500',
//   },
//   clearAllText: {
//     color: '#666',
//     fontSize: 14,
//     fontWeight: '500',
//   },
//   recentSearchesContainer: {
//     gap: 8,
//   },
//   recentSearchItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: 'white',
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: '#E0E0E0',
//   },
//   recentSearchText: {
//     marginLeft: 8,
//     fontSize: 14,
//     color: '#333',
//   },
//   searchResultsContainer: {
//     flex: 1,
//     backgroundColor: '#F5F5F5',
//   },
//   resultsHeader: {
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     backgroundColor: 'white',
//     borderBottomWidth: 1,
//     borderBottomColor: '#E0E0E0',
//   },
//   resultsCount: {
//     fontSize: 14,
//     color: '#666',
//     fontWeight: '500',
//   },
//   resultsList: {
//     flex: 1,
//   },
//   searchResultItem: {
//     flexDirection: 'row',
//     backgroundColor: 'white',
//     padding: 12,
//     marginHorizontal: 16,
//     marginVertical: 4,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: '#E0E0E0',
//   },
//   resultImage: {
//     width: 60,
//     height: 60,
//     borderRadius: 8,
//     marginRight: 12,
//   },
//   resultInfo: {
//     flex: 1,
//     justifyContent: 'space-between',
//   },
//   resultName: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: '#333',
//     marginBottom: 2,
//   },
//   resultBrand: {
//     fontSize: 12,
//     color: '#666',
//     marginBottom: 2,
//   },
//   resultDescription: {
//     fontSize: 12,
//     color: '#666',
//     lineHeight: 16,
//     marginBottom: 4,
//   },
//   resultPrice: {
//     fontSize: 16,
//     fontWeight: 'bold',
//     color: '#4CAF50',
//   },
//   loadingContainer: {
//     padding: 20,
//     alignItems: 'center',
//   },
//   loadingText: {
//     fontSize: 14,
//     color: '#666',
//   },
//   trendingGrid: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     gap: 8,
//     marginTop: 8
//   },
//   trendingItem: {
//     backgroundColor: 'white',
//     paddingHorizontal: 12,
//     paddingVertical: 6,
//     borderRadius: 16,
//     marginRight: 1,
//     borderWidth: 1,
//     borderColor: '#E0E0E0',
//   },
//   trendingText: {
//     fontSize: 14,
//     color: '#333',
//   },
//   horizontalCategoryItem: {
//     backgroundColor: '#fff',
//     borderRadius: 30,
//     padding: 6,
//     width: 175,
//     flexDirection: 'row',
//     height: 'auto',
//     marginRight: 12,
//     alignItems: 'center',
//   },
//   categoryIcon: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginRight: 10,
//   },
//   categoryEmoji: {
//     fontSize: 18,
//   },
//   categoryTextContainer: {
//     flex: 1,
//   },
//   horizontalCategoryName: {
//     fontSize: 12,
//     fontWeight: '600',
//     color: '#333',
//     marginBottom: 3,
//   },
//   horizontalCategoryCount: {
//     fontSize: 10,
//     color: '#666',
//   },
//   horizontalBrandItem: {
//     backgroundColor: '#fff',
//     borderRadius: 30,
//     padding: 6,
//     width: 175,
//     flexDirection: 'row',
//     height: 'auto',
//     marginRight: 12,
//     alignItems: 'center',
//   },
//   brandLogo: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginRight: 10,
//   },
//   brandLogoText: {
//     color: '#fff',
//     fontSize: 14,
//     fontWeight: '700',
//   },
//   brandTextContainer: {
//     flex: 1,
//   },
//   horizontalBrandName: {
//     fontSize: 12,
//     fontWeight: '600',
//     color: '#333',
//     marginBottom: 3,
//   },
//   horizontalBrandCount: {
//     fontSize: 10,
//     color: '#666',
//   },
//   contentContainer: { 
//     flex: 1 
//   },
//   productsContainer: { 
//     paddingLeft: 10, 
//     paddingRight: 10, 
//     paddingBottom: 20 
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
//   searchContainer: {
//     paddingHorizontal: 40,
//     paddingTop: 30,
//     paddingBottom: 20,
//     backgroundColor: '#F5F5F5',
//   },
//   searchInputContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: 'white',
//     borderRadius: 25,
//     paddingHorizontal: 24,
//     borderWidth: 1,
//     borderColor: '#E0E0E0',
//     maxWidth: 800,
//     alignSelf: 'center',
//     width: '100%',
//   },
//   searchInput: {
//     flex: 1,
//     paddingVertical: 14,
//     fontSize: 20,
//     color: '#333',
//   },
//   clearButton: {
//     padding: 8,
//   },
//   scrollContent: {
//     flex: 1,
//     paddingHorizontal: 40,
//     maxWidth: 1200,
//     alignSelf: 'center',
//     width: '100%',
//   },
//   section: {
//     marginBottom: 30,
//   },
//   sectionHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginBottom: 20,
//   },
//   sectionTitle: {
//     fontSize: 24,
//     fontWeight: '700',
//     color: 'black',
//     marginTop: 4
//   },
//   viewAllText: {
//     color: '#7E7E7E',
//     fontSize: 21,
//     fontWeight: '600',
//   },
//   clearAllText: {
//     color: '#666',
//     fontSize: 20,
//     fontWeight: '600',
//   },
//   recentSearchesContainer: {
//     gap: 12,
//   },
//   recentSearchItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: 'white',
//     paddingHorizontal: 20,
//     paddingVertical: 16,
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: '#E0E0E0',
//   },
//   recentSearchText: {
//     marginLeft: 12,
//     fontSize: 20,
//     color: '#333',
//   },
//   searchResultsContainer: {
//     flex: 1,
//     backgroundColor: '#F5F5F5',
//   },
//   resultsHeader: {
//     paddingHorizontal: 40,
//     paddingVertical: 20,
//     backgroundColor: 'white',
//     borderBottomWidth: 1,
//     borderBottomColor: '#E0E0E0',
//   },
//   resultsCount: {
//     fontSize: 18,
//     color: '#666',
//     fontWeight: '600',
//   },
//   resultsList: {
//     flex: 1,
//   },
//   searchResultItem: {
//     flexDirection: 'row',
//     backgroundColor: 'white',
//     padding: 20,
//     marginHorizontal: 40,
//     marginVertical: 8,
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: '#E0E0E0',
//   },
//   resultImage: {
//     width: 100,
//     height: 100,
//     borderRadius: 12,
//     marginRight: 20,
//   },
//   resultInfo: {
//     flex: 1,
//     justifyContent: 'space-between',
//   },
//   resultName: {
//     fontSize: 22,
//     fontWeight: '600',
//     color: '#333',
//     marginBottom: 4,
//   },
//   resultBrand: {
//     fontSize: 16,
//     color: '#666',
//     marginBottom: 4,
//   },
//   resultDescription: {
//     fontSize: 16,
//     color: '#666',
//     lineHeight: 22,
//     marginBottom: 8,
//   },
//   resultPrice: {
//     fontSize: 24,
//     fontWeight: 'bold',
//     color: '#4CAF50',
//   },
//   loadingContainer: {
//     padding: 30,
//     alignItems: 'center',
//   },
//   loadingText: {
//     fontSize: 18,
//     color: '#666',
//   },
//   trendingGrid: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     gap: 12,
//     marginTop: 12
//   },
//   trendingItem: {
//     backgroundColor: 'white',
//     paddingHorizontal: 18,
//     paddingVertical: 10,
//     borderRadius: 20,
//     marginRight: 2,
//     borderWidth: 1,
//     borderColor: '#E0E0E0',
//   },
//   trendingText: {
//     fontSize: 20,
//     color: '#333',
//   },
//   horizontalCategoryItem: {
//     backgroundColor: '#fff',
//     borderRadius: 35,
//     padding: 10,
//     width: 250,
//     flexDirection: 'row',
//     height: 'auto',
//     marginRight: 16,
//     alignItems: 'center',
//   },
//   categoryIcon: {
//     width: 60,
//     height: 60,
//     borderRadius: 30,
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginRight: 14,
//   },
//   categoryEmoji: {
//     fontSize: 28,
//   },
//   categoryTextContainer: {
//     flex: 1,
//   },
//   horizontalCategoryName: {
//     fontSize: 22,
//     fontWeight: '600',
//     color: '#333',
//     marginBottom: 4,
//   },
//   horizontalCategoryCount: {
//     fontSize: 17,
//     color: '#666',
//   },
//   horizontalBrandItem: {
//     backgroundColor: '#fff',
//     borderRadius: 35,
//     padding: 10,
//     width: 250,
//     flexDirection: 'row',
//     height: 'auto',
//     marginRight: 16,
//     alignItems: 'center',
//   },
//   brandLogo: {
//     width: 60,
//     height: 60,
//     borderRadius: 30,
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginRight: 14,
//   },
//   brandLogoText: {
//     color: '#fff',
//     fontSize: 22,
//     fontWeight: '700',
//   },
//   brandTextContainer: {
//     flex: 1,
//   },
//   horizontalBrandName: {
//     fontSize: 22,
//     fontWeight: '600',
//     color: '#333',
//     marginBottom: 4,
//   },
//   horizontalBrandCount: {
//     fontSize: 17,
//     color: '#666',
//   },
//   contentContainer: { 
//     flex: 1 
//   },
//   productsContainer: { 
//     paddingLeft: 20, 
//     paddingRight: 20, 
//     paddingBottom: 30 
//   },
// });

// export default Search;








import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Image,
  Dimensions,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ActivityIndicator } from 'react-native';
import { GetAllCategories } from '../../api/Product-categories.js';
import { GetAllProductBrands } from '../../api/Allproductbrand.js';
import { IMAGES_URL } from '../../constant/constant';
const {width: deviceWidth, height: deviceHeight} = Dimensions.get('window');
const baseWidth = 375; // Base width for standard scaling (iPhone 6/7/8)
const baseHeight = 667; // Base height for standard scaling (iPhone 6/7/8)
const scaleWidth = deviceWidth / baseWidth;
const scaleHeight = deviceHeight / baseHeight;
const scale = Math.min(scaleWidth, scaleHeight); // Use the smaller scale for better proportionality
const Search = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [categories, setCategories] = useState([]); // ✅ NEW
  const [categoriesLoading, setCategoriesLoading] = useState(true); // ✅ NEW
  const [brands, setBrands] = useState([]); // ✅ NEW
  const [brandsLoading, setBrandsLoading] = useState(true); // ✅ NEW
  const [recentSearches, setRecentSearches] = useState([
    'Toyota Parts',
    'Mango Chutney', 
    'Cinnamon Sticks'
  ]);
  useEffect(() => {
    const loadRecentSearches = async () => {
      const saved = await AsyncStorage.getItem('recentSearches');
      if (saved) setRecentSearches(JSON.parse(saved));
    };
    loadRecentSearches();
  }, []);

  const [showResults, setShowResults] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));

  const { width: screenWidth } = dimensions;
  const isTablet = screenWidth >= 768;

// ✅ Fetch categories from API
useEffect(() => {
  fetchCategories();
}, []);
// ✅ Fetch brands from API
useEffect(() => {
  fetchBrands();
}, []);

useEffect(() => {
  if (!categoriesLoading && !brandsLoading && recentSearches.length === 0) {
    const initialSearches = [];
    
    // Add first 2 categories
    categories.slice(0, 2).forEach(cat => {
      if (cat.name) initialSearches.push(cat.name);
    });
    
    // Add first 1 brand
    brands.slice(0, 1).forEach(brand => {
      if (brand.name) initialSearches.push(brand.name);
    });
    
    if (initialSearches.length > 0) {
      setRecentSearches(initialSearches);
    }
  }
}, [categoriesLoading, brandsLoading, categories, brands]);

// const fetchCategories = async () => {
//   // ... existing code
// };
const fetchCategories = async () => {
  try {
    setCategoriesLoading(true);
    console.log('🚀 Fetching categories...');
    const response = await GetAllCategories();
    
    if (response?.data && Array.isArray(response.data)) {
      const colors = ['#FF6B35', '#FFA500', '#4CAF50', '#E91E63', '#9C27B0', '#2196F3', '#FF5722', '#607D8B'];
      
      const transformedCategories = response.data.slice(0, 8).map((category, index) => ({
        id: category.categoryID?.toString() || (index + 1).toString(),
        name: category.categoryName || 'Unknown Category',
        icon: '📦',
        productCount: category.productCount || 0,
        color: colors[index % colors.length],
        image: category.imageName 
          ? `${IMAGES_URL}/products/${category.imageName}` 
          : null,
      }));
      
      setCategories(transformedCategories);
      console.log('✅ Categories fetched:', transformedCategories.length);
    }
  } catch (error) {
    console.error('❌ Error fetching categories:', error);
    setCategories([]);
  } finally {
    setCategoriesLoading(false);
  }
};
// ✅ Fetch brands from API
const fetchBrands = async () => {
  try {
    setBrandsLoading(true);
    console.log('🚀 Fetching brands...');
    const response = await GetAllProductBrands();
    
    if (response?.data && Array.isArray(response.data)) {
      const colors = ['#E31837', '#1B365D', '#4A90E2', '#9C27B0', '#FF6B35', '#4CAF50', '#FF5722', '#607D8B'];
      
      const transformedBrands = response.data.slice(0, 8).map((brand, index) => ({
        id: brand.brandID?.toString() || (index + 1).toString(),
        name: brand.brandName || 'Unknown Brand',
        logo: (brand.brandName || 'B').substring(0, 1).toUpperCase(),
        productCount: brand.productCount || 0,
        color: colors[index % colors.length],
        image: brand.imageName 
          ? `${IMAGES_URL}/products/${brand.imageName}` 
          : null,
      }));
      
      setBrands(transformedBrands);
      console.log('✅ Brands fetched:', transformedBrands.length);
    }
  } catch (error) {
    console.error('❌ Error fetching brands:', error);
    setBrands([]);
  } finally {
    setBrandsLoading(false);
  }
};

const handleViewAllCategories = async () => {
  try {
    console.log('🚀 Fetching all categories...');
    const response = await GetAllCategories();
    console.log('✅ Categories fetched:', response?.data);
    
    navigation.navigate('Categories', { 
      categories: response?.data || [] 
    });
  } catch (error) {
    console.error('❌ Error fetching categories:', error);
    Alert.alert('Error', 'Failed to fetch categories. Please try again later.');
  }
};

// ✅ Handle View All Brands
const handleViewAllBrands = async () => {
  try {
    console.log('🚀 Fetching all brands...');
    const response = await GetAllProductBrands();
    console.log('✅ Brands fetched:', response?.data);
    
    navigation.navigate('Brands', { 
      brands: response?.data || [] 
    });
  } catch (error) {
    console.error('❌ Error fetching brands:', error);
    Alert.alert('Error', 'Failed to fetch brands. Please try again later.');
  }
};


  const handleSearch = (query) => {
    setSearchQuery(query);
    setIsSearching(true);
  
    if (query.trim() === '') {
      setSearchResults([]);
      setShowResults(false);
      setIsSearching(false);
      return;
    }
  
    // Search from categories
    const filteredCategories = categories.filter(category =>
      category.name?.toLowerCase().includes(query.toLowerCase())
    ).map(cat => ({ ...cat, type: 'category' }));
  
    // Search from brands
    const filteredBrands = brands.filter(brand =>
      brand.name?.toLowerCase().includes(query.toLowerCase())
    ).map(brand => ({ ...brand, type: 'brand' }));
  
    // Combine results
    const combinedResults = [...filteredCategories, ...filteredBrands];
  
    setSearchResults(combinedResults);
    setShowResults(true);
    setIsSearching(false);
  };

  const handleSearchSubmit = async () => {
    const trimmed = searchQuery.trim();
    if (trimmed === '') return;
  
    // ✅ Check if search matches any category or brand from API
    const matchedCategory = categories.find(cat => 
      cat.name?.toLowerCase() === trimmed.toLowerCase()
    );
    const matchedBrand = brands.find(brand => 
      brand.name?.toLowerCase() === trimmed.toLowerCase()
    );
  
    // ✅ Only save if it matches an actual API product
    if (matchedCategory || matchedBrand) {
      const matchedName = matchedCategory ? matchedCategory.name : matchedBrand.name;
      
      if (!recentSearches.includes(matchedName)) {
        const updated = [matchedName, ...recentSearches.slice(0, 4)];
        setRecentSearches(updated);
  
        try {
          await AsyncStorage.setItem('recentSearches', JSON.stringify(updated));
        } catch (error) {
          console.log('Error saving recent searches', error);
        }
      }
    }
  };

  const handleRecentSearchTap = (searchTerm) => {
    setSearchQuery(searchTerm);
    handleSearch(searchTerm);
  };

  const handleTrendingTap = (searchTerm) => {
    setSearchQuery(searchTerm);
    handleSearch(searchTerm);
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSearchResults([]);
    setShowResults(false);
  };

  const navigateToProduct = (product) => {
    if (navigation) {
      navigation.navigate('SingleProduct', { product });
    }
  };

  const currentStyles = isTablet ? tabletStyles : styles;
  const iconSize = isTablet ? 24 : 20;

  const renderSearchResult = ({ item }) => (
    <TouchableOpacity 
      style={currentStyles.searchResultItem}
      onPress={() => {
        if (item.type === 'category') {
          navigation.navigate('Categories', { categories: [item] });
        } else {
          navigation.navigate('Brands', { brands: [item] });
        }
      }}
    >
      <View style={[currentStyles.resultImage, { backgroundColor: item.color, justifyContent: 'center', alignItems: 'center' }]}>
        {item.image ? (
          <Image 
            source={{ uri: item.image }} 
            style={{ width: '100%', height: '100%', borderRadius: 8 }}
            resizeMode="cover"
          />
        ) : (
          <Text style={{ fontSize: 24 }}>{item.icon || item.logo}</Text>
        )}
      </View>
      <View style={currentStyles.resultInfo}>
        <Text style={currentStyles.resultName} numberOfLines={1}>{item.name}</Text>
        <Text style={currentStyles.resultBrand}>
          {item.type === 'category' ? 'Category' : 'Brand'}
        </Text>
        <Text style={currentStyles.resultPrice}>{item.productCount} Products</Text>
      </View>
    </TouchableOpacity>
  );

  const renderCategoryItem = ({ item }) => (
    <TouchableOpacity 
      style={currentStyles.horizontalCategoryItem}
      onPress={() => {
        setSearchQuery(item.name);
        handleSearch(item.name);
      }}
    >
      <View style={[currentStyles.categoryIcon, { backgroundColor: item.color }]}>
        {item.image ? (
          <Image 
            source={{ uri: item.image }} 
            style={{ width: '100%', height: '100%', borderRadius: 8 }}
            resizeMode="cover"
          />
        ) : (
          <Text style={currentStyles.categoryEmoji}>{item.icon}</Text>
        )}
      </View>
      <View style={currentStyles.categoryTextContainer}>
        <Text style={currentStyles.horizontalCategoryName}>{item.name}</Text>
        <Text style={currentStyles.horizontalCategoryCount}>{item.productCount} Products</Text>
      </View>
    </TouchableOpacity>
  );

  const renderBrandItem = ({ item }) => (
    <TouchableOpacity 
      style={currentStyles.horizontalBrandItem}
      onPress={() => {
        setSearchQuery(item.name);
        handleSearch(item.name);
      }}
    >
      <View style={[currentStyles.brandLogo, { backgroundColor: item.color }]}>
        {item.image ? (
          <Image 
            source={{ uri: item.image }} 
            style={{ width: '100%', height: '100%', borderRadius: 8 }}
            resizeMode="cover"
          />
        ) : (
          <Text style={currentStyles.brandLogoText}>{item.logo}</Text>
        )}
      </View>
      <View style={currentStyles.brandTextContainer}>
        <Text style={currentStyles.horizontalBrandName}>{item.name}</Text>
        <Text style={currentStyles.horizontalBrandCount}>{item.productCount} Products</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={currentStyles.container}>
      <View style={currentStyles.searchContainer}>
        <View style={currentStyles.searchInputContainer}>
          <TextInput
            style={currentStyles.searchInput}
            placeholder=""
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={handleSearch}
            onSubmitEditing={handleSearchSubmit}
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={clearSearch} style={currentStyles.clearButton}>
              <Icon name="close-circle" size={iconSize} color="#666" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {showResults && (
        <View style={currentStyles.searchResultsContainer}>
          <View style={currentStyles.resultsHeader}>
            <Text style={currentStyles.resultsCount}>
              {searchResults.length} results for "{searchQuery}"
            </Text>
          </View>
          <FlatList
            data={searchResults}
            renderItem={renderSearchResult}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            style={currentStyles.resultsList}
          />
        </View>
      )}

      {!showResults && (
        <ScrollView style={currentStyles.scrollContent} showsVerticalScrollIndicator={false}>
          {recentSearches.length > 0 && (
            <View style={currentStyles.section}>
              <View style={currentStyles.sectionHeader}>
                <Text style={currentStyles.sectionTitle}>Recent Searches</Text>
                <TouchableOpacity 
  onPress={async () => {
    setRecentSearches([]);
    await AsyncStorage.removeItem('recentSearches');
  }}
>
                  <Text style={currentStyles.clearAllText}>Clear All</Text>
                </TouchableOpacity>
              </View>
              <View style={currentStyles.recentSearchesContainer}>
                {recentSearches.map((search, index) => (
                  <TouchableOpacity
                    key={index}
                    style={currentStyles.recentSearchItem}
                    onPress={() => handleRecentSearchTap(search)}
                  >
                    <Icon name="time-outline" size={isTablet ? 20 : 16} color="#666" />
                    <Text style={currentStyles.recentSearchText}>{search}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* <View style={currentStyles.section}>
            <Text style={currentStyles.sectionTitle}>Trending Products</Text>
            <View style={currentStyles.trendingGrid}>
              <TouchableOpacity 
                style={currentStyles.trendingItem}
                onPress={() => handleTrendingTap('Toyota Parts')}
              >
                <Text style={currentStyles.trendingText}>Toyota Parts</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={currentStyles.trendingItem}
                onPress={() => handleTrendingTap('Mango Chutney')}
              >
                <Text style={currentStyles.trendingText}>Mango Chutney</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={currentStyles.trendingItem}
                onPress={() => handleTrendingTap('Cinnamon Sticks')}
              >
                <Text style={currentStyles.trendingText}>Cinnamon Sticks</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={currentStyles.trendingItem}
                onPress={() => handleTrendingTap('Pure Butter Ghee')}
              >
                <Text style={currentStyles.trendingText}>Pure Butter Ghee</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={currentStyles.trendingItem}
                onPress={() => handleTrendingTap('Chia Peas')}
              >
                <Text style={currentStyles.trendingText}>Chia Peas</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={currentStyles.trendingItem}
                onPress={() => handleTrendingTap('Crisp 99')}
              >
                <Text style={currentStyles.trendingText}>Crisp 99</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={currentStyles.trendingItem}
                onPress={() => handleTrendingTap('Curry Powder')}
              >
                <Text style={currentStyles.trendingText}>Curry Powder</Text>
              </TouchableOpacity>
            </View>
          </View> */}
<View style={currentStyles.section}>
  <Text style={currentStyles.sectionTitle}>Trending</Text>
  {categoriesLoading && brandsLoading ? (
    <View style={{ padding: 20, alignItems: 'center' }}>
      <ActivityIndicator size="small" color="#A7C257" />
      <Text style={{ marginTop: 10, color: '#666', fontSize: 12 }}>Loading...</Text>
    </View>
  ) : (
    <View style={currentStyles.trendingGrid}>
      {/* Show first 4 categories */}
      {categories.slice(0, 4).map((category) => (
        <TouchableOpacity 
          key={`cat-${category.id}`}
          style={currentStyles.trendingItem}
          onPress={() => handleTrendingTap(category.name)}
        >
          <Text style={currentStyles.trendingText} numberOfLines={1}>
            {category.name}
          </Text>
        </TouchableOpacity>
      ))}
      {/* Show first 3 brands */}
      {brands.slice(0, 3).map((brand) => (
        <TouchableOpacity 
          key={`brand-${brand.id}`}
          style={currentStyles.trendingItem}
          onPress={() => handleTrendingTap(brand.name)}
        >
          <Text style={currentStyles.trendingText} numberOfLines={1}>
            {brand.name}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  )}
</View>


          <View style={currentStyles.section}>
            <View style={currentStyles.sectionHeader}>
              <Text style={currentStyles.sectionTitle}>Categories</Text>
              <TouchableOpacity onPress={handleViewAllCategories} activeOpacity={0.7}>
  <Text style={currentStyles.viewAllText}>View All</Text>
</TouchableOpacity>
            </View>
            {categoriesLoading ? (
              <View style={{ padding: 20, alignItems: 'center' }}>
                <ActivityIndicator size="small" color="#A7C257" />
                <Text style={{ marginTop: 10, color: '#666', fontSize: 12 }}>Loading categories...</Text>
              </View>
            ) : categories.length === 0 ? (
              <View style={{ padding: 20, alignItems: 'center' }}>
                <Text style={{ color: '#666', fontSize: 14 }}>No categories available</Text>
              </View>
            ) : (
              <FlatList
                data={categories}
                renderItem={renderCategoryItem}
                keyExtractor={(item) => item.id}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={currentStyles.productsContainer}
              />
            )}
          </View>

          <View style={currentStyles.section}>
            <View style={currentStyles.sectionHeader}>
              <Text style={currentStyles.sectionTitle}>Brands</Text>
              <TouchableOpacity onPress={handleViewAllBrands} activeOpacity={0.7}>
  <Text style={currentStyles.viewAllText}>View All</Text>
</TouchableOpacity>
            </View>
            {brandsLoading ? (
              <View style={{ padding: 20, alignItems: 'center' }}>
                <ActivityIndicator size="small" color="#A7C257" />
                <Text style={{ marginTop: 10, color: '#666', fontSize: 12 }}>Loading brands...</Text>
              </View>
            ) : brands.length === 0 ? (
              <View style={{ padding: 20, alignItems: 'center' }}>
                <Text style={{ color: '#666', fontSize: 14 }}>No brands available</Text>
              </View>
            ) : (
              <FlatList
                data={brands}
                renderItem={renderBrandItem}
                keyExtractor={(item) => item.id}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={currentStyles.productsContainer}
              />
            )}
          </View>
        </ScrollView>
      )}

      {isSearching && (
        <View style={currentStyles.loadingContainer}>
          <Text style={currentStyles.loadingText}>Searching...</Text>
        </View>
      )}
    </View>
  );
};

// ==========================================
// MOBILE STYLES (Original - Unchanged)
// ==========================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 10,
    backgroundColor: '#F5F5F5',
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 20,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  searchInput: {
    flex: 1,
    paddingVertical: 8,
    fontSize: 16,
    color: '#333',
  },
  clearButton: {
    padding: 4,
  },
  scrollContent: {
    flex: 1,
    paddingHorizontal: 16,
  },
  section: {
    marginBottom: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: 'black',
    marginTop: 2
  },
  viewAllText: {
    color: '#7E7E7E',
    fontSize: 14,
    fontWeight: '500',
  },
  clearAllText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '500',
  },
  recentSearchesContainer: {
    gap: 8,
  },
  recentSearchItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  recentSearchText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#333',
  },
  searchResultsContainer: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  resultsHeader: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  resultsCount: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  resultsList: {
    flex: 1,
  },
  searchResultItem: {
    flexDirection: 'row',
    backgroundColor: 'white',
    padding: 12,
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  resultImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
  },
  resultInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  resultName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  resultBrand: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  resultDescription: {
    fontSize: 12,
    color: '#666',
    lineHeight: 16,
    marginBottom: 4,
  },
  resultPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 14,
    color: '#666',
  },
  trendingGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8
  },
  trendingItem: {
    backgroundColor: 'white',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 1,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  trendingText: {
    fontSize: 14,
    color: '#333',
  },
  horizontalCategoryItem: {
    backgroundColor: '#fff',
    borderRadius: 30,
    padding: 6,
    width: 175,
    flexDirection: 'row',
    height: 'auto',
    marginRight: 12,
    alignItems: 'center',
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  categoryEmoji: {
    fontSize: 18,
  },
  categoryTextContainer: {
    flex: 1,
  },
  horizontalCategoryName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    marginBottom: 3,
  },
  horizontalCategoryCount: {
    fontSize: 10,
    color: '#666',
  },
  horizontalBrandItem: {
    backgroundColor: '#fff',
    borderRadius: 30,
    padding: 6,
    width: 175,
    flexDirection: 'row',
    height: 'auto',
    marginRight: 12,
    alignItems: 'center',
  },
  brandLogo: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  brandLogoText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  brandTextContainer: {
    flex: 1,
  },
  horizontalBrandName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    marginBottom: 3,
  },
  horizontalBrandCount: {
    fontSize: 10,
    color: '#666',
  },
  contentContainer: { 
    flex: 1 
  },
  productsContainer: { 
    paddingLeft: 10, 
    paddingRight: 10, 
    paddingBottom: 20 
  },
});

// ==========================================
// TABLET STYLES (Separate - New)
// ==========================================
const tabletStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  searchContainer: {
    paddingHorizontal: 40,
    paddingTop: 30,
    paddingBottom: 20,
    backgroundColor: '#F5F5F5',
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 25,
    paddingHorizontal: 24,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    maxWidth: 800,
    alignSelf: 'center',
    width: '100%',
  },
  searchInput: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 20,
    color: '#333',
  },
  clearButton: {
    padding: 8,
  },
  scrollContent: {
    flex: 1,
    paddingHorizontal: 40,
    maxWidth: 1200,
    alignSelf: 'center',
    width: '100%',
  },
  section: {
    marginBottom: 30,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: 'black',
    marginTop: 4
  },
  viewAllText: {
    color: '#7E7E7E',
    fontSize: 21,
    fontWeight: '600',
  },
  clearAllText: {
    color: '#666',
    fontSize: 20,
    fontWeight: '600',
  },
  recentSearchesContainer: {
    gap: 12,
  },
  recentSearchItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  recentSearchText: {
    marginLeft: 12,
    fontSize: 20,
    color: '#333',
  },
  searchResultsContainer: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  resultsHeader: {
    paddingHorizontal: 40,
    paddingVertical: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  resultsCount: {
    fontSize: 18,
    color: '#666',
    fontWeight: '600',
  },
  resultsList: {
    flex: 1,
  },
  searchResultItem: {
    flexDirection: 'row',
    backgroundColor: 'white',
    padding: 20,
    marginHorizontal: 40,
    marginVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  resultImage: {
    width: 100,
    height: 100,
    borderRadius: 12,
    marginRight: 20,
  },
  resultInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  resultName: {
    fontSize: 22,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  resultBrand: {
    fontSize: 16,
    color: '#666',
    marginBottom: 4,
  },
  resultDescription: {
    fontSize: 16,
    color: '#666',
    lineHeight: 22,
    marginBottom: 8,
  },
  resultPrice: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  loadingContainer: {
    padding: 30,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 18,
    color: '#666',
  },
  trendingGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 12
  },
  trendingItem: {
    backgroundColor: 'white',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 2,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  trendingText: {
    fontSize: 20,
    color: '#333',
  },
  horizontalCategoryItem: {
    backgroundColor: '#fff',
    borderRadius: 35,
    padding: 10,
    width: 250,
    flexDirection: 'row',
    height: 'auto',
    marginRight: 16,
    alignItems: 'center',
  },
  categoryIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  categoryEmoji: {
    fontSize: 28,
  },
  categoryTextContainer: {
    flex: 1,
  },
  horizontalCategoryName: {
    fontSize: 22,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  horizontalCategoryCount: {
    fontSize: 17,
    color: '#666',
  },
  horizontalBrandItem: {
    backgroundColor: '#fff',
    borderRadius: 35,
    padding: 10,
    width: 250,
    flexDirection: 'row',
    height: 'auto',
    marginRight: 16,
    alignItems: 'center',
  },
  brandLogo: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  brandLogoText: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
  },
  brandTextContainer: {
    flex: 1,
  },
  horizontalBrandName: {
    fontSize: 22,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  horizontalBrandCount: {
    fontSize: 17,
    color: '#666',
  },
  contentContainer: { 
    flex: 1 
  },
  productsContainer: { 
    paddingLeft: 20, 
    paddingRight: 20, 
    paddingBottom: 30 
  },
});

export default Search;
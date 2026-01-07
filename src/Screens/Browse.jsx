import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Image,
  FlatList,
  Dimensions,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { useCart } from '../Context/CartContext';
import { font } from '../Assets/fonts';
import productImage from '../Assets/Images/product.png';
import RowLogo from '../Assets/Images/RowLogo.svg';
import Rowbold from '../Assets/Images/rowbold.svg';
import FilterLogo from '../Assets/Images/FilterLogo.svg';
import RectLogo from '../Assets/Images/RectLogo.svg';
import Bgrid from '../Assets/Images/bgrid.svg';
import Delete from '../Assets/Images/Delete.svg';
import Ionicons from 'react-native-vector-icons/Ionicons';
import PlusIcon from '../Assets/Images/PlusIcon.svg';
import Minusicon from '../Assets/Images/minusicon.svg';

const { width: deviceWidth, height: deviceHeight } = Dimensions.get('window');
const baseWidth = 375; // Base width for standard scaling (iPhone 6/7/8)
const baseHeight = 667; // Base height for standard scaling (iPhone 6/7/8)
const scaleWidth = deviceWidth / baseWidth;
const scaleHeight = deviceHeight / baseHeight;
const scale = Math.min(scaleWidth, scaleHeight); // Use the smaller scale for better proportionality
import { IMAGES_URL } from '../constant/constant';
import { GetAllCategories } from '../api/Product-categories.js';
import { GetAllProductBrands } from '../api/Allproductbrand.js';
import { Alert } from 'react-native';
const BrowseScreen = ({ route }) => {
  const [searchText, setSearchText] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilter, setShowFilter] = useState(false);
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const [loading, setLoading] = useState(false);
  const [productCategories, setProductCategories] = useState([]); // ✅ ADD THIS
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [productBrands, setProductBrands] = useState([]);
  const [brandsLoading, setBrandsLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState(
    route?.params?.filterCategory || null,
  );
  const [filterBrand, setFilterBrand] = useState(
    route?.params?.filterBrand || null,
  );

  const itemsPerPage = 20;
  const navigation = useNavigation();

  const {
    addToCart,
    incrementItem,
    decrementItem,
    removeItem,
    getItemQuantity,
  } = useCart();

  const { width: screenWidth, height: screenHeight } = dimensions;
  const isTablet = screenWidth >= 768;
  const isLandscape = screenWidth > screenHeight;

  const getGridColumns = () => {
    if (viewMode !== 'grid') return 1;
    if (isTablet && isLandscape) return 3;
    if (isTablet) return 2;
    return 2;
  };

  const numColumns = getGridColumns();

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  // ✅ ADD THIS ENTIRE BLOCK (NEW)
  useEffect(() => {
    fetchCategories();
  }, []);
  useEffect(() => {
    fetchBrands();
  }, []);

  // ✅ FIXED: Only run once when screen receives new params
  useEffect(() => {
    const categoryFromParams = route?.params?.filterCategory;
    const brandFromParams = route?.params?.filterBrand;

    if (categoryFromParams !== undefined) {
      console.log('📂 Filter received from Home:', categoryFromParams);
      setFilterCategory(categoryFromParams);
    }
    if (brandFromParams !== undefined) {
      console.log('🏷️ Brand filter received:', brandFromParams);
      setFilterBrand(brandFromParams);
    }
  }, [route?.params]);
  // ✅ ADD THIS ENTIRE FUNCTION (NEW)
  const fetchCategories = async () => {
    try {
      setCategoriesLoading(true);
      console.log('🚀 Fetching categories...');
      const response = await GetAllCategories();
      console.log('✅ Categories fetched:', response?.data);

      if (response?.data && Array.isArray(response.data)) {
        const transformedCategories = response.data.map((category, index) => ({
          id: category.categoryID?.toString() || (index + 1).toString(),
          name: category.categoryName || ' Category not found',
          productCount: category.productCount || 0,
          // icon: category.icon || category.categoryIcon || '📦', // ✅ CHANGED THIS LINE
          image: category.imageName
            ? { uri: `${IMAGES_URL}${category.imageName}` }
            : null,
          // ✅ Keep icon as fallback
          icon: '📦',
        }));

        setProductCategories(transformedCategories);
        console.log('✅ Categories set:', transformedCategories.length);
      }
    } catch (error) {
      console.error('❌ Error fetching categories:', error);
      setProductCategories([]);
    } finally {
      setCategoriesLoading(false);
    }
  };

  const fetchBrands = async () => {
    try {
      setBrandsLoading(true);
      console.log('🚀 Fetching brands...');
      const response = await GetAllProductBrands();
      console.log('✅ Brands fetched:', response?.data);

      if (response?.data && Array.isArray(response.data)) {
        const colors = [
          '#6366F1',
          '#0EA5E9',
          '#F59E0B',
          '#EF4444',
          '#10B981',
          '#8B5CF6',
          '#F97316',
          '#EC4899',
        ];

        const transformedBrands = response.data.map((brand, index) => ({
          id: brand.brandID?.toString() || (index + 1).toString(),
          name: brand.brandName || 'Brand not found',
          productCount: brand.productCount || 0,
          logo: (brand.brandName || 'B').substring(0, 2).toUpperCase(),
          color: colors[index % colors.length],
          image: brand.imageName
            ? { uri: `${IMAGES_URL}${brand.imageName}` }
            : null,
        }));

        setProductBrands(transformedBrands);
        console.log('✅ Brands set:', transformedBrands.length);
      }
    } catch (error) {
      console.error('❌ Error fetching brands:', error);
      setProductBrands([]);
    } finally {
      setBrandsLoading(false);
    }
  };

  const handleViewAll = async () => {
    try {
      console.log('🚀 Fetching categories...');
      const response = await GetAllCategories();
      console.log('✅ Categories fetched:', response?.data);

      // Navigate to Categories screen with data
      navigation.navigate('Categories', {
        categories: response?.data || [],
      });
    } catch (error) {
      console.error('❌ Error fetching categories:', error);
      Alert.alert(
        'Error',
        'Failed to fetch categories. Please try again later.',
      );
    }
  };

  const handleViewAllBrands = async () => {
    try {
      console.log('🚀 Fetching brands...');
      const response = await GetAllProductBrands();
      console.log('✅ Brands fetched:', response?.data);

      // Navigate to Brands screen with data
      navigation.navigate('Brands', {
        brands: response?.data || [],
      });
    } catch (error) {
      console.error('❌ Error fetching brands:', error);
      Alert.alert('Error', 'Failed to fetch brands. Please try again later.');
    }
  };

  const newArrivalsFromAPI = route?.params?.newArrivals || [];

const transformAPIProducts = apiProducts => {
  return apiProducts.map((product, index) => ({
    id: `${product.productID || 'product'}-${index}`,
      name: product.productName || '  not found',
      description: product.productDescription || '',
      // unit: product.unit || 'N/A',
      packSize: product.unit || 'not found',
      price:
        product.price && product.price > 0
          ? `£${product.price.toFixed(2)}`
          : 'nt found',
      brand: product.brandName || 'not found',
      categoryName: product.categoryName || 'not found',
      image: product.imageName
        ? { uri: `${IMAGES_URL}${product.imageName}` }
        : productImage,
    }));
  };

  const products = useMemo(() => {
    if (newArrivalsFromAPI.length > 0) {
      console.log('✅ Displaying API products:', newArrivalsFromAPI.length);
      return transformAPIProducts(newArrivalsFromAPI);
    }

    console.log('ℹ️ No API data, using hardcoded products');
  }, [newArrivalsFromAPI]);

  useEffect(() => {
    if (newArrivalsFromAPI.length > 0) {
      console.log(
        '📦 Received new arrivals from API:',
        newArrivalsFromAPI.length,
      );
      console.log('📊 First product:', newArrivalsFromAPI[0]);
    }
  }, [newArrivalsFromAPI]);

  const filteredProducts = useMemo(() => {
    let result = products || [];

    if (filterCategory) {
      result = result.filter(
        product =>
          product.categoryName?.toLowerCase() === filterCategory.toLowerCase(),
      );
    }

    if (filterBrand) {
      result = result.filter(
        product => product.brand?.toLowerCase() === filterBrand.toLowerCase(),
      );
    }

    if (searchText.trim()) {
      result = result.filter(
        product =>
          product.name.toLowerCase().includes(searchText.toLowerCase()) ||
          product.brand.toLowerCase().includes(searchText.toLowerCase()) ||
          product.categoryName.toLowerCase().includes(searchText.toLowerCase()),
      );
    }

    return result;
  }, [products, searchText, filterCategory, filterBrand]);

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredProducts.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredProducts, currentPage, itemsPerPage]);

  const renderCategoryItem = ({ item }) => (
    <TouchableOpacity
      onPress={() => {
        setFilterCategory(item.name);
        setShowFilter(false);
        setCurrentPage(1);
      }}
      style={[
        isTablet
          ? tabletStyles.horizontalCategoryItem
          : styles.horizontalCategoryItem,
        filterCategory === item.name && {
          borderColor: '#A7C257',
          borderWidth: 2,
        },
      ]}
    >
      <View style={isTablet ? tabletStyles.categoryIcon : styles.categoryIcon}>
        {item.image ? (
          <Image
            source={item.image}
            style={{
              width: '100%',
              height: '100%',
              borderRadius: 8,
            }}
            resizeMode="cover"
          />
        ) : (
          <Text
            style={isTablet ? tabletStyles.categoryEmoji : styles.categoryEmoji}
          >
            {item.icon}
          </Text>
        )}
      </View>
      <View style={{ paddingLeft: 15, paddingTop: 10 }}>
        <Text
          style={
            isTablet
              ? tabletStyles.horizontalCategoryName
              : styles.horizontalCategoryName
          }
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {item.name.length > 15
            ? item.name.substring(0, 14) + '...'
            : item.name}
        </Text>
        <Text
          style={
            isTablet
              ? tabletStyles.horizontalCategoryCount
              : styles.horizontalCategoryCount
          }
        >
          {item.productCount} Products
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderBrandItem = ({ item }) => (
    <TouchableOpacity
      onPress={() => {
        setFilterBrand(item.name);
        setShowFilter(false);
        setCurrentPage(1);
      }}
      style={[
        isTablet
          ? tabletStyles.horizontalBrandItem
          : styles.horizontalBrandItem,
        filterBrand === item.name && {
          borderColor: '#A7C257',
          borderWidth: 2,
        },
      ]}
    >
      <View
        style={[
          isTablet ? tabletStyles.brandLogo : styles.brandLogo,
          { backgroundColor: item.color },
        ]}
      >
        <Text
          style={isTablet ? tabletStyles.brandLogoText : styles.brandLogoText}
        >
          {item.logo}
        </Text>
      </View>
      <View>
        <Text
          style={
            isTablet
              ? tabletStyles.horizontalBrandName
              : styles.horizontalBrandName
          }
        >
          {item.name}
        </Text>
        <Text
          style={
            isTablet
              ? tabletStyles.horizontalBrandCount
              : styles.horizontalBrandCount
          }
        >
          {item.productCount} Products
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderProductCard = ({ item }) => {
    const quantity = getItemQuantity(item.id);

    if (viewMode === 'list') {
      return (
        <View style={isTablet ? tabletStyles.listCard : styles.listCard}>
          <TouchableOpacity
            onPress={() =>
              navigation.navigate('SingleProduct', { product: item })
            }
          >
            <Image
              source={item.image}
              style={isTablet ? tabletStyles.listImage : styles.listImage}
            />
          </TouchableOpacity>
          <View style={{ flex: 1, justifyContent: 'space-between' }}>
            <View>
              <Text
                style={
                  isTablet
                    ? tabletStyles.listProductName
                    : styles.listProductName
                }
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {item.name.length > 24
                  ? item.name.substring(0, 21) + '..'
                  : item.name}
              </Text>
              <View
                style={
                  isTablet
                    ? tabletStyles.listAttributesRow
                    : styles.listAttributesRow
                }
              >
                <TouchableOpacity
                  onPress={() => {
                    setFilterBrand(item.brand);
                    setCurrentPage(1);
                  }}
                >
                  <Text
                    style={
                      isTablet
                        ? tabletStyles.listAttributeTag
                        : styles.listAttributeTag
                    }
                  >
                    {item.categoryName}
                  </Text>
                  {/* <Text
    style={
      isTablet
        ? tabletStyles.listAttributeTag
        : styles.listAttributeTag
    }
  >
    {item.brand}
  </Text> */}
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    setFilterCategory(item.categoryName);
                    setCurrentPage(1);
                  }}
                >
                  {/* <Text
    style={
      isTablet
        ? tabletStyles.listAttributeTag
        : styles.listAttributeTag
    }
  >
    {item.categoryName}
  </Text> */}

                  <Text
                    style={
                      isTablet
                        ? tabletStyles.listAttributeTag
                        : styles.listAttributeTag
                    }
                  >
                    {item.brand}
                  </Text>
                </TouchableOpacity>
              </View>
              <Text
                style={
                  isTablet ? tabletStyles.listPackSize : styles.listPackSize
                }
              >
                Pack Size: {item.packSize}
              </Text>
            </View>
            <View
              style={isTablet ? tabletStyles.listPriceRow : styles.listPriceRow}
            >
              <Text
                style={
                  isTablet
                    ? tabletStyles.listProductPrice
                    : styles.listProductPrice
                }
              >
                {item.price}
              </Text>
              {quantity === 0 ? (
                <TouchableOpacity
                  style={
                    isTablet ? tabletStyles.listAddButton : styles.listAddButton
                  }
                  onPress={() => addToCart(item)}
                >
                  <PlusIcon
                    width={isTablet ? 18 : 15}
                    height={isTablet ? 18 : 15}
                  />
                </TouchableOpacity>
              ) : (
                <View
                  style={
                    isTablet
                      ? tabletStyles.listQuantityContainer
                      : styles.listQuantityContainer
                  }
                >
                  {quantity === 1 ? (
                    <TouchableOpacity
                      style={
                        isTablet
                          ? tabletStyles.deleteButton // ✅ NEW - Different style
                          : styles.deleteButton
                      }
                      onPress={() => decrementItem(item.id)}
                    >
                      <Delete
                        width={isTablet ? 40 : 25}
                        height={isTablet ? 40 : 25}
                      />
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      style={
                        isTablet
                          ? tabletStyles.listQuantityButton
                          : styles.listQuantityButton
                      }
                      onPress={() => decrementItem(item.id)}
                    >
                      <Minusicon
                        width={isTablet ? 18 : 15}
                        height={isTablet ? 18 : 15}
                      />
                    </TouchableOpacity>
                  )}
                  <Text
                    style={
                      isTablet
                        ? tabletStyles.listQuantityText
                        : styles.listQuantityText
                    }
                  >
                    {quantity}
                  </Text>
                  <TouchableOpacity
                    style={
                      isTablet
                        ? tabletStyles.listQuantityButton
                        : styles.listQuantityButton
                    }
                    onPress={() => incrementItem(item.id)}
                  >
                    <PlusIcon
                      width={isTablet ? 18 : 15}
                      height={isTablet ? 18 : 15}
                    />
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        </View>
      );
    }
    ///////////grid view///////////////
    return (
      <View
        style={[
          isTablet ? tabletStyles.gridCard : styles.gridCard,
          { width: screenWidth / numColumns - (isTablet ? 40 : 30) },
        ]}
      >
        <TouchableOpacity
          onPress={() =>
            navigation.navigate('SingleProduct', { product: item })
          }
        >
          <Image
            source={item.image}
            style={
              isTablet ? tabletStyles.gridProductImage : styles.gridProductImage
            }
          />
        </TouchableOpacity>
        <Text
          style={
            isTablet ? tabletStyles.gridProductName : styles.gridProductName
          }
          numberOfLines={1}
        >
          {item.name}
        </Text>
        <View
          style={
            isTablet ? tabletStyles.gridAttributesRow : styles.gridAttributesRow
          }
        >
          <TouchableOpacity
            onPress={() => {
              setFilterCategory(item.categoryName);
              setCurrentPage(1);
            }}
          >
            <Text
              style={
                isTablet
                  ? tabletStyles.gridAttributeTag
                  : styles.gridAttributeTag
              }
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {item.categoryName.length > 10
                ? item.categoryName.substring(0, 8) + '..'
                : item.categoryName}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              setFilterBrand(item.brand);
              setCurrentPage(1);
            }}
          >
            <Text
              style={
                isTablet
                  ? tabletStyles.gridAttributeTag
                  : styles.gridAttributeTag
              }
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {item.brand.length > 10
                ? item.brand.substring(0, 8) + '..'
                : item.brand}
            </Text>
          </TouchableOpacity>
        </View>
        <Text
          style={isTablet ? tabletStyles.gridPackSize : styles.gridPackSize}
        >
          Pack Size: {item.packSize}
        </Text>
        <View
          style={isTablet ? tabletStyles.gridPriceRow : styles.gridPriceRow}
        >
          <Text
            style={
              isTablet ? tabletStyles.gridProductPrice : styles.gridProductPrice
            }
          >
            {item.price}
          </Text>
          {quantity === 0 ? (
            <TouchableOpacity
              style={
                isTablet ? tabletStyles.gridAddButton : styles.gridAddButton
              }
              onPress={() => addToCart(item)}
            >
              <PlusIcon
                width={isTablet ? 18 : 15}
                height={isTablet ? 18 : 15}
              />
            </TouchableOpacity>
          ) : (
            <View
              style={
                isTablet
                  ? tabletStyles.gridQuantityContainer
                  : styles.gridQuantityContainer
              }
            >
              {quantity === 1 ? (
                <TouchableOpacity
                  style={
                    isTablet
                      ? tabletStyles.deleteButton // ✅ NEW - Different style
                      : styles.deleteButton
                  }
                  onPress={() => decrementItem(item.id)}
                >
                  <Delete
                    width={isTablet ? 40 : 25}
                    height={isTablet ? 40 : 25}
                  />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={
                    isTablet
                      ? tabletStyles.gridQuantityButton
                      : styles.gridQuantityButton
                  }
                  onPress={() => decrementItem(item.id)}
                >
                  <Minusicon
                    width={isTablet ? 18 : 15}
                    height={isTablet ? 18 : 15}
                  />
                </TouchableOpacity>
              )}
              <Text
                style={
                  isTablet
                    ? tabletStyles.gridQuantityText
                    : styles.gridQuantityText
                }
              >
                {quantity}
              </Text>
              <TouchableOpacity
                style={
                  isTablet
                    ? tabletStyles.gridQuantityButton
                    : styles.gridQuantityButton
                }
                onPress={() => incrementItem(item.id)}
              >
                <PlusIcon
                  width={isTablet ? 18 : 15}
                  height={isTablet ? 18 : 15}
                />
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    );
  };

  const renderPagination = () => {
    if (totalPages <= 1) return null;

    const pages = [];
    const maxVisiblePages = isTablet ? 10 : 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage < maxVisiblePages - 1) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <TouchableOpacity
          key={i}
          style={[
            isTablet ? tabletStyles.paginationButton : styles.paginationButton,
            currentPage === i &&
              (isTablet ? tabletStyles.activePage : styles.activePage),
          ]}
          onPress={() => setCurrentPage(i)}
        >
          <Text
            style={[
              isTablet ? tabletStyles.paginationText : styles.paginationText,
              currentPage === i &&
                (isTablet
                  ? tabletStyles.activePageText
                  : styles.activePageText),
            ]}
          >
            {i}
          </Text>
        </TouchableOpacity>,
      );
    }

    return (
      <View
        style={
          isTablet
            ? tabletStyles.paginationContainer
            : styles.paginationContainer
        }
      >
        <TouchableOpacity
          style={[
            isTablet ? tabletStyles.paginationButton : styles.paginationButton,
            currentPage === 1 &&
              (isTablet ? tabletStyles.disabledButton : styles.disabledButton),
          ]}
          onPress={() => setCurrentPage(currentPage - 1)}
          disabled={currentPage === 1}
        >
          <Ionicons
            name="chevron-back"
            size={isTablet ? 24 : 20}
            color={currentPage === 1 ? '#ccc' : '#333'}
          />
        </TouchableOpacity>
        {pages}
        <TouchableOpacity
          style={[
            isTablet ? tabletStyles.paginationButton : styles.paginationButton,
            currentPage === totalPages &&
              (isTablet ? tabletStyles.disabledButton : styles.disabledButton),
          ]}
          onPress={() => setCurrentPage(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          <Ionicons
            name="chevron-forward"
            size={isTablet ? 24 : 20}
            color={currentPage === totalPages ? '#ccc' : '#333'}
          />
        </TouchableOpacity>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <View
          style={[
            styles.container,
            { justifyContent: 'center', alignItems: 'center' },
          ]}
        >
          <ActivityIndicator size="large" color="#A7C257" />
          <Text
            style={{
              marginTop: 20,
              fontSize: isTablet ? 20 : 16,
              color: '#666',
              fontFamily: font.regular,
            }}
          >
            Loading products...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <LinearGradient
        colors={['#000000', '#000000', '#000000']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={isTablet ? tabletStyles.header1 : styles.header1}
      >
        <View style={isTablet ? tabletStyles.searchBar : styles.searchBar}>
          <TextInput
            placeholder="Search"
            style={isTablet ? tabletStyles.searchInput : styles.searchInput}
            value={searchText}
            onChangeText={text => {
              setSearchText(text);
              setCurrentPage(1);
            }}
            placeholderTextColor="black"
          />
          <Ionicons
            name="search-outline"
            size={isTablet ? 24 : 17}
            color="#7E7E7E"
          />
        </View>
      </LinearGradient>

      <View
        style={isTablet ? tabletStyles.viewToggleRow : styles.viewToggleRow}
      >
        <TouchableOpacity
          style={[
            isTablet ? tabletStyles.viewButton : styles.viewButton,
            isTablet ? tabletStyles.filterButton : styles.filterButton,
          ]}
          onPress={() => setShowFilter(!showFilter)}
        >
          {showFilter ? (
            <>
              <Text
                style={isTablet ? tabletStyles.closeIcon : styles.closeIcon}
              >
                ✕
              </Text>
              <Text
                style={isTablet ? tabletStyles.filterText : styles.filterText}
              >
                Close
              </Text>
            </>
          ) : (
            <>
              <FilterLogo
                width={isTablet ? 30 : 15}
                height={isTablet ? 30 : 15}
              />
              <Text
                style={isTablet ? tabletStyles.filterText : styles.filterText}
              >
                Filter
              </Text>
            </>
          )}
        </TouchableOpacity>

        <View style={isTablet ? tabletStyles.toggleGroup : styles.toggleGroup}>
          <TouchableOpacity
            style={isTablet ? tabletStyles.viewButton : styles.viewButton}
            onPress={() => setViewMode('list')}
          >
            {viewMode === 'list' ? (
              <Rowbold width={isTablet ? 30 : 20} height={isTablet ? 30 : 20} />
            ) : (
              <RowLogo width={isTablet ? 30 : 20} height={isTablet ? 30 : 20} />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={isTablet ? tabletStyles.viewButton : styles.viewButton}
            onPress={() => setViewMode('grid')}
          >
            {viewMode === 'grid' ? (
              <RectLogo
                width={isTablet ? 30 : 17}
                height={isTablet ? 30 : 17}
              />
            ) : (
              <Bgrid width={isTablet ? 30 : 20} height={isTablet ? 30 : 20} />
            )}
          </TouchableOpacity>
        </View>
      </View>

      {(filterCategory || filterBrand) && (
        <View
          style={{
            borderBottomWidth: 1,
            paddingHorizontal: 15,
            paddingVertical: 10,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                flexWrap: 'wrap',
                flex: 1,
              }}
            >
              <Ionicons
                name="filter"
                size={isTablet ? 20 : 16}
                color="#000"
              />

              {filterCategory && (
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    backgroundColor: '#fff',
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    borderRadius: 15,
                    marginLeft: 8,
                    borderWidth: 1,
                    borderColor: '#000',
                  }}
                >
                  <Text
                    style={{
                      fontSize: isTablet ? 14 : 12,
                      color: '#333',
                      fontFamily: font.regular,
                    }}
                  >
                    {filterCategory}
                  </Text>
                  <TouchableOpacity
                    onPress={() => {
                      setFilterCategory(null);
                      setCurrentPage(1);
                    }}
                    style={{ marginLeft: 6 }}
                  >
                    <Ionicons
                      name="close-circle"
                      size={isTablet ? 18 : 16}
                      color="#000"
                    />
                  </TouchableOpacity>
                </View>
              )}

              {filterBrand && (
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    backgroundColor: '#fff',
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    borderRadius: 15,
                    marginLeft: 8,
                    borderWidth: 1,
                    borderColor: '#6366F1',
                  }}
                >
                  <Text
                    style={{
                      fontSize: isTablet ? 14 : 12,
                      color: '#333',
                      fontFamily: font.regular,
                    }}
                  >
                    {filterBrand}
                  </Text>
                  <TouchableOpacity
                    onPress={() => {
                      setFilterBrand(null);
                      setCurrentPage(1);
                    }}
                    style={{ marginLeft: 6 }}
                  >
                    <Ionicons
                      name="close-circle"
                      size={isTablet ? 18 : 16}
                      color="#6366F1"
                    />
                  </TouchableOpacity>
                </View>
              )}
            </View>

            <TouchableOpacity
              onPress={() => {
                setFilterCategory(null);
                setFilterBrand(null);
                setCurrentPage(1);
              }}
              style={{
                backgroundColor: '#000',
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 15,
                flexDirection: 'row',
                alignItems: 'center',
                marginLeft: 10,
              }}
            >
              <Text
                style={{
                  color: '#fff',
                  fontSize: isTablet ? 14 : 12,
                  fontFamily: font.medium,
                }}
              >
                Clear All
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* <ScrollView showsVerticalScrollIndicator={false}> */}
      {showFilter && (
        <View
          style={isTablet ? tabletStyles.filterContent : styles.filterContent}
        >
          <View
            style={isTablet ? tabletStyles.filterSection : styles.filterSection}
          >
            <View
              style={
                isTablet
                  ? tabletStyles.filterSectionHeader
                  : styles.filterSectionHeader
              }
            >
              <Text
                style={
                  isTablet
                    ? tabletStyles.filterSectionTitle
                    : styles.filterSectionTitle
                }
              >
                Product Categories
              </Text>
              <TouchableOpacity
                onPress={handleViewAll} // ✅ CHANGED THIS LINE
              >
                <Text
                  style={
                    isTablet ? tabletStyles.viewAllText : styles.viewAllText
                  }
                >
                  View All →
                </Text>
              </TouchableOpacity>
            </View>

            {categoriesLoading ? (
              <View style={{ padding: 20, alignItems: 'center' }}>
                <ActivityIndicator size="small" color="#A7C257" />
                <Text style={{ marginTop: 10, color: '#666', fontSize: 12 }}>
                  Loading categories...
                </Text>
              </View>
            ) : productCategories.length === 0 ? (
              <View style={{ padding: 20, alignItems: 'center' }}>
                <Text style={{ color: '#666', fontSize: 14 }}>
                  No categories available
                </Text>
              </View>
            ) : (
              <FlatList
                data={productCategories}
                renderItem={renderCategoryItem}
                keyExtractor={item => item.id}
                horizontal={true}
                showsHorizontalScrollIndicator={false}
                ItemSeparatorComponent={() => <View style={{ width: 12 }} />}
                contentContainerStyle={
                  isTablet
                    ? tabletStyles.horizontalListContainer
                    : styles.horizontalListContainer
                }
              />
            )}
          </View>

          <View
            style={isTablet ? tabletStyles.filterSection : styles.filterSection}
          >
            <View
              style={
                isTablet
                  ? tabletStyles.filterSectionHeader
                  : styles.filterSectionHeader
              }
            >
              <Text
                style={
                  isTablet
                    ? tabletStyles.filterSectionTitle
                    : styles.filterSectionTitle
                }
              >
                Popular Brand
              </Text>
              <TouchableOpacity onPress={handleViewAllBrands}>
                <Text
                  style={
                    isTablet ? tabletStyles.viewAllText : styles.viewAllText
                  }
                >
                  View All →
                </Text>
              </TouchableOpacity>
            </View>

            {brandsLoading ? (
              <View style={{ padding: 20, alignItems: 'center' }}>
                <ActivityIndicator size="small" color="#A7C257" />
                <Text style={{ marginTop: 10, color: '#666', fontSize: 12 }}>
                  Loading brands...
                </Text>
              </View>
            ) : productBrands.length === 0 ? (
              <View style={{ padding: 20, alignItems: 'center' }}>
                <Text style={{ color: '#666', fontSize: 14 }}>
                  No brands available
                </Text>
              </View>
            ) : (
              <FlatList
                data={productBrands}
                renderItem={renderBrandItem}
                keyExtractor={item => item.id}
                horizontal={true}
                showsHorizontalScrollIndicator={false}
                ItemSeparatorComponent={() => <View style={{ width: 12 }} />}
                contentContainerStyle={
                  isTablet
                    ? tabletStyles.horizontalListContainer
                    : styles.horizontalListContainer
                }
              />
            )}
          </View>
        </View>
      )}
      <ScrollView showsVerticalScrollIndicator={false}  contentContainerStyle={{ paddingBottom:70 }} >
        <View
          style={
            isTablet ? tabletStyles.productsContainer : styles.productsContainer
          }
        >
          {paginatedProducts.length === 0 ? (
            <View
              style={{
                alignItems: 'center',
                marginTop: 50,
                paddingHorizontal: 20,
              }}
            >
              <Ionicons
                name="cube-outline"
                size={isTablet ? 80 : 60}
                color="#ccc"
              />
              <Text
                style={{
                  fontSize: isTablet ? 22 : 18,
                  color: '#666',
                  fontFamily: font.regular,
                  marginTop: 15,
                  textAlign: 'center',
                }}
              >
                No products available
              </Text>
              {(filterCategory || filterBrand) && (
                <Text
                  style={{
                    fontSize: isTablet ? 16 : 14,
                    color: '#999',
                    fontFamily: font.regular,
                    marginTop: 8,
                    textAlign: 'center',
                  }}
                >
                  No products found for{' '}
                  {filterCategory ? `"${filterCategory}"` : ''}
                  {filterCategory && filterBrand ? ' and ' : ''}
                  {filterBrand ? `"${filterBrand}"` : ''}
                </Text>
              )}
              {(filterCategory || filterBrand) && (
                <TouchableOpacity
                  onPress={() => {
                    setFilterCategory(null);
                    setFilterBrand(null);
                    setCurrentPage(1);
                  }}
                  style={{
                    backgroundColor: '#A7C257',
                    paddingHorizontal: 20,
                    paddingVertical: 10,
                    borderRadius: 20,
                    marginTop: 20,
                  }}
                >
                  <Text
                    style={{
                      color: '#fff',
                      fontSize: isTablet ? 16 : 14,
                      fontFamily: font.medium,
                    }}
                  >
                    Clear Filters
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          ) : (
            <FlatList
              data={paginatedProducts}
              renderItem={renderProductCard}
              keyExtractor={(item, index) =>
                item.id?.toString() || index.toString()
              }
              numColumns={viewMode === 'grid' ? numColumns : 1}
              key={viewMode + numColumns}
              columnWrapperStyle={
                viewMode === 'grid'
                  ? isTablet
                    ? tabletStyles.rowWrap
                    : styles.rowWrap
                  : null
              }
              scrollEnabled={false}
            />
          )}
        </View>

        {renderPagination()}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },

  header1: {
    paddingHorizontal: 16,
    paddingBottom: 20,
    paddingTop: 10,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },

  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 25,
    marginTop: 6,
    paddingHorizontal: 10,
    height: 40,
  },
  searchInput: {
    flex: 1,
    fontWeight: 400,
    fontSize: 12,
    fontFamily: font.regular,
    color: '#717171',
  },

  viewToggleRow: {
    marginTop: 3,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
  },

  viewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 40,
    paddingHorizontal: 3,
    borderRadius: 8,
    marginLeft: 8,
  },

  filterButton: {
    marginLeft: 12,
    borderRadius: 5,
    borderColor: 'black',
    borderWidth: 1,
    height: 24,
    width: 70,
  },
  filterText: {
    marginLeft: 6,
    fontSize: 12,
    fontFamily: font.regular,
    color: 'black',
    fontWeight: '400',
  },

  closeIcon: {
    fontSize: 14,
    fontFamily: font.medium,
    color: '#666',
    fontWeight: '500',
    marginRight: 6,
  },

  toggleGroup: { flexDirection: 'row', alignItems: 'center' },

  filterContent: {
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  filterSection: {
    marginBottom: 20,
  },
  filterSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  filterSectionTitle: {
    fontSize: 16,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#333',
  },
  viewAllText: {
    fontSize: 13,
    fontFamily: font.medium,
    color: '#666',
    fontWeight: '500',
  },

  horizontalListContainer: {
    paddingHorizontal: 5,
  },

  horizontalCategoryItem: {
    backgroundColor: '#fff',
    borderRadius: 30,
    width: 180,
    height: 60,
    flexDirection: 'row',
    paddingHorizontal:10
  },
  categoryIcon: {
    marginTop: 10,

    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F0F0F0',
  },
  categoryEmoji: {
    fontSize: 20,
  },
  horizontalCategoryName: {
    fontSize: 14,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  horizontalCategoryCount: {
    fontSize: 11,
    fontFamily: font.regular,
    color: '#666',
  },

  horizontalBrandItem: {
    backgroundColor: '#fff',
    borderRadius: 30,
    padding: 6,
    width: 145,
    flexDirection: 'row',
    height: 'auto',
  },
  brandLogo: {
    width: 35,
    height: 35,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandLogoText: {
    color: '#fff',
    fontSize: 14,
    fontFamily: font.bold,
    fontWeight: '700',
  },
  horizontalBrandName: {
    fontSize: 13,
    fontFamily: font.medium,
    fontWeight: '500',
    color: '#333',
    paddingTop: 8,
    paddingLeft: 8,
    marginBottom: 2,
  },
  horizontalBrandCount: {
    fontSize: 10,
    fontFamily: font.regular,
    color: '#666',
    paddingLeft: 8,
  },

  productsContainer: { padding: 10, paddingBottom: 20 },
  rowWrap: {
    justifyContent: 'space-between',
  },

  // ✅ GRID VIEW STYLES
  gridCard: {
    // flex: 1,
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    margin: 6, 
    borderWidth: 0.2,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    minWidth: (Dimensions.get('window').width - 40) / 2,
  },

  gridProductImage: {
    width: '100%',
    height: 150,
    borderRadius: 12,
    marginBottom: 12,
  },

  gridProductName: {
    fontSize: 16,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#222',
    marginBottom: 8,
  },

  gridAttributesRow: {
    flexDirection: 'row',
    marginTop: 6,
    marginBottom: 6,
  },

  gridAttributeTag: {
    backgroundColor: 'white',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    marginRight: 8,
    fontSize: 12,
    fontFamily: font.medium,
    color: 'black',
    fontWeight: '500',
  },

  gridPackSize: {
    fontSize: 14,
    fontFamily: font.regular,
    color: 'black',
    marginBottom: 8,
    fontWeight: '400',
  },

  gridProductPrice: {
    fontSize: 18,
    fontFamily: font.bold,
    fontWeight: '600',
    color: '#000',
  },

  gridPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },

  gridAddButton: {
    backgroundColor: 'black',
    borderRadius: 5,
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },

  gridQuantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D9D9D9',
    borderRadius: 5,
  },

  gridQuantityButton: {
    backgroundColor: 'black',
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 5,
  },

  gridQuantityText: {
    marginHorizontal: 8,
    fontSize: 16,
    fontFamily: font.medium,
    fontWeight: '500',
    color: 'black',
  },
  deleteButton: {
    backgroundColor: '#D9D9D9',
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 5,
  },

  // ✅ LIST VIEW STYLES
  listCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 15,
    marginVertical: 5,
    elevation: 3,
    shadowColor: '#000',
    height: 130,
    marginLeft: 5,
    marginRight: 5,
  },

  listImage: {
    width: 123,
    height: 98,
    borderRadius: 12,
    marginRight: 15,
  },

  listProductName: {
    fontSize: 16,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#222',
    marginBottom: 3,
    paddingTop: 8,
  },

  listAttributesRow: {
    flexDirection: 'row',
    marginTop: 6,
    marginBottom: 6,
  },

  listAttributeTag: {
    backgroundColor: 'white',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#7E7E7E',
    marginRight: 8,
    fontSize: 12,
    fontFamily: font.medium,
    color: 'black',
    fontWeight: '500',
  },

  listPackSize: {
    fontSize: 14,
    fontFamily: font.regular,
    color: 'black',
    fontWeight: '400',
  },

  listProductPrice: {
    fontSize: 18,
    fontFamily: font.bold,
    fontWeight: '600',
    color: '#000',
  },

  listPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    marginBottom: 15,
  },

  listAddButton: {
    backgroundColor: 'black',
    borderRadius: 5,
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 125,
    marginRight: 14,
  },

  listQuantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D9D9D9',
    borderRadius: 5,
    marginLeft: 65,
    marginRight: 30,
    // borderWidth:3,
    // borderColor:"black",
  },

  listQuantityButton: {
    backgroundColor: 'black',
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },

  listQuantityText: {
    marginHorizontal: 8,
    fontSize: 20,
    fontFamily: font.medium,
    fontWeight: '500',
    color: 'black',
  },
  deleteButton: {
    backgroundColor: '#D9D9D9', // ✅ Red background for delete
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 5,
  },
  // PAGINATION STYLES
paginationContainer: {
  flexDirection: 'row',
  justifyContent: 'center',
  alignItems: 'center',
  paddingVertical: 20,
  paddingHorizontal: 20,
  backgroundColor: '#F5F5F5',
  marginBottom: 0,  // ✅ Changed from 80 to 0
  marginTop: 10,
},
  paginationButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 5,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  activePage: {
    backgroundColor: '#000',
  },
  disabledButton: {
    backgroundColor: '#f0f0f0',
  },
  paginationText: {
    fontSize: 14,
    fontFamily: font.medium,
    fontWeight: '500',
    color: '#333',
  },
  activePageText: {
    color: '#fff',
    fontFamily: font.semibold,
    fontWeight: '600',
  },
});

// TABLET STYLES
const tabletStyles = StyleSheet.create({
  header1: {
    paddingHorizontal: 40,
    paddingBottom: 30,
    paddingTop: 15,
    borderBottomLeftRadius: 50,
    borderBottomRightRadius: 50,
  },

  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 30,
    marginTop: 15,
    paddingHorizontal: 20,
    height: 50,
  },
  searchInput: {
    flex: 1,
    fontSize: 18,
    fontFamily: font.regular,
    color: '#333',
  },

  viewToggleRow: {
    marginTop: -4,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 15,
  },

  viewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 50,
    paddingHorizontal: 8,
    borderRadius: 10,
    marginLeft: 12,
  },

  filterButton: {
    marginLeft: 15,
    borderRadius: 8,
    borderColor: 'black',
    borderWidth: 1,
    height: 40,
    width: 100,
  },
  filterText: {
    marginLeft: 8,
    fontSize: 20,
    fontFamily: font.medium,
    color: 'black',
    fontWeight: '500',
  },

  closeIcon: {
    fontSize: 25,
    fontFamily: font.medium,
    color: '#666',
    fontWeight: '500',
    marginRight: 8,
  },

  toggleGroup: { flexDirection: 'row', alignItems: 'center' },

  filterContent: {
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 47,
    paddingBottom: 15,
  },
  filterSection: {
    marginBottom: 30,
  },
  filterSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  filterSectionTitle: {
    fontSize: 25,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#333',
  },
  viewAllText: {
    fontSize: 20,
    fontFamily: font.medium,
    color: '#666',
    fontWeight: '500',
  },

  horizontalListContainer: {
    paddingHorizontal: 8,
  },

  horizontalCategoryItem: {
    backgroundColor: '#fff',
    borderRadius: 35,
    padding: 10,
    width: 260,
    flexDirection: 'row',
    height: 'auto',
  },
  categoryIcon: {
    width: 60,
    height: 60,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F0F0F0',
  },
  categoryEmoji: {
    fontSize: 35,
  },
  horizontalCategoryName: {
    fontSize: 22,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  horizontalCategoryCount: {
    fontSize: 20,
    fontFamily: font.regular,
    color: '#666',
  },

  horizontalBrandItem: {
    backgroundColor: '#fff',
    borderRadius: 35,
    padding: 10,
    width: 220,
    flexDirection: 'row',
    height: 'auto',
  },
  brandLogo: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandLogoText: {
    color: '#fff',
    fontSize: 18,
    fontFamily: font.bold,
    fontWeight: '700',
  },
  horizontalBrandName: {
    fontSize: 18,
    fontFamily: font.medium,
    fontWeight: '500',
    color: '#333',
    paddingTop: 15,
    paddingLeft: 12,
    marginBottom: 3,
  },
  horizontalBrandCount: {
    fontSize: 13,
    fontFamily: font.regular,
    color: '#666',
    paddingLeft: 12,
  },

  productsContainer: {
    padding: 30,
    paddingBottom: 40,
  },
  rowWrap: {
    justifyContent: 'flex-start',
  },

  // ✅ TABLET GRID VIEW STYLES
  gridCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    margin: 6,
    borderWidth: 0.2,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },

  gridProductImage: {
    width: '100%',
    height: 200,
    borderRadius: 15,
    marginBottom: 15,
  },

  gridProductName: {
    fontSize: 20,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#222',
    marginBottom: 10,
  },

  gridAttributesRow: {
    flexDirection: 'row',
    marginTop: 8,
    marginBottom: 8,
  },

  gridAttributeTag: {
    backgroundColor: 'white',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    marginRight: 10,
    fontSize: 14,
    fontFamily: font.medium,
    color: 'black',
    fontWeight: '500',
  },

  gridPackSize: {
    fontSize: 16,
    fontFamily: font.regular,
    color: 'black',
    marginBottom: 10,
    fontWeight: '400',
  },

  gridProductPrice: {
    fontSize: 22,
    fontFamily: font.bold,
    fontWeight: '600',
    color: '#000',
  },

  gridPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 15,
  },

  gridAddButton: {
    backgroundColor: 'black',
    borderRadius: 12,
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },

  gridQuantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D9D9D9',
    borderRadius: 12,
  },

  gridQuantityButton: {
    backgroundColor: 'black',
    width: 45,
    height: 45,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 5,
  },

  gridQuantityText: {
    marginHorizontal: 15,
    fontSize: 20,
    fontFamily: font.medium,
    fontWeight: '500',
    color: 'black',
  },

  deleteButton: {
    backgroundColor: '#D9D9D9', // ✅ Red background for delete
    width: 45,
    height: 45,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 5,
  },
  // ✅ TABLET LIST VIEW STYLES
  listCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    marginVertical: 15,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    height: 250,
  },

  listImage: {
    width: 200,
    height: 200,
    borderRadius: 15,
    marginRight: 20,
  },

  listProductName: {
    fontSize: 20,
    fontFamily: font.semibold,
    fontWeight: '600',
    color: '#222',
    marginBottom: 10,
  },

  listAttributesRow: {
    flexDirection: 'row',
    marginTop: 8,
    marginBottom: 8,
  },

  listAttributeTag: {
    backgroundColor: 'white',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    marginRight: 10,
    fontSize: 14,
    fontFamily: font.medium,
    color: 'black',
    fontWeight: '500',
  },

  listPackSize: {
    fontSize: 16,
    fontFamily: font.regular,
    color: 'black',
    marginBottom: 10,
    fontWeight: '400',
  },

  listProductPrice: {
    fontSize: 22,
    fontFamily: font.bold,
    fontWeight: '600',
    color: '#000',
  },

  listPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 15,
  },

  listAddButton: {
    backgroundColor: 'black',
    borderRadius: 12,
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },

  listQuantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D9D9D9',
    borderRadius: 12,
  },

  listQuantityButton: {
    backgroundColor: 'black',
    width: 45,
    height: 45,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 5,
  },

  listQuantityText: {
    marginHorizontal: 15,
    fontSize: 20,
    fontFamily: font.medium,
    fontWeight: '500',
    color: 'black',
  },
  deleteButton: {
    backgroundColor: '#D9D9D9', // ✅ Red background for delete
    width: 45,
    height: 45,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 5,
  },
  // TABLET PAGINATION
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 30,
    backgroundColor: '#F5F5F5',
    marginBottom: 100,
    marginTop: 15,
  },
  paginationButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 8,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  activePage: {
    backgroundColor: '#000',
  },
  disabledButton: {
    backgroundColor: '#f0f0f0',
  },
  paginationText: {
    fontSize: 16,
    fontFamily: font.medium,
    fontWeight: '500',
    color: '#333',
  },
  activePageText: {
    color: '#fff',
    fontFamily: font.semibold,
    fontWeight: '600',
  },
});

export default BrowseScreen;

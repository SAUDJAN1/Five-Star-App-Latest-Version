
import React, { createContext, useContext, useReducer, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Initial state
const initialState = {
  cartItems: [],
  totalQuantity: 0,
  totalPrice: 0,
  orderedItems: [],
  currentUserEmail: null, // ✅ Track current user
};

// Action types
const CART_ACTIONS = {
  ADD_ITEM: 'ADD_ITEM',
  INCREMENT_ITEM: 'INCREMENT_ITEM',
  DECREMENT_ITEM: 'DECREMENT_ITEM',
  REMOVE_ITEM: 'REMOVE_ITEM',
  CLEAR_CART: 'CLEAR_CART',
  SAVE_ORDER_AND_CLEAR: 'SAVE_ORDER_AND_CLEAR',
  CLEAR_ORDERED_ITEMS: 'CLEAR_ORDERED_ITEMS',
  LOAD_USER_ORDERS: 'LOAD_USER_ORDERS', // ✅ New action
  SET_CURRENT_USER: 'SET_CURRENT_USER', // ✅ New action
};

// Reducer function
const cartReducer = (state, action) => {
  switch (action.type) {
    case CART_ACTIONS.ADD_ITEM: {
      const { product } = action.payload;
      const existingItem = state.cartItems.find(item => item.id === product.id);
      
      if (existingItem) {
        const updatedItems = state.cartItems.map(item =>
          item.id === product.id 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
        
        return {
          ...state,
          cartItems: updatedItems,
          totalQuantity: state.totalQuantity + 1,
          totalPrice: state.totalPrice + parseFloat(product.price.replace('£', '')),
        };
      } else {
        const newItem = {
          ...product,
          quantity: 1,
          price: parseFloat(product.price.replace('£', '')),
        };
        
        return {
          ...state,
          cartItems: [...state.cartItems, newItem],
          totalQuantity: state.totalQuantity + 1,
          totalPrice: state.totalPrice + newItem.price,
        };
      }
    }
    
    case CART_ACTIONS.INCREMENT_ITEM: {
      const { productId } = action.payload;
      const updatedItems = state.cartItems.map(item =>
        item.id === productId 
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
      
      const item = state.cartItems.find(item => item.id === productId);
      
      return {
        ...state,
        cartItems: updatedItems,
        totalQuantity: state.totalQuantity + 1,
        totalPrice: state.totalPrice + item.price,
      };
    }
    
    case CART_ACTIONS.DECREMENT_ITEM: {
      const { productId } = action.payload;
      const item = state.cartItems.find(item => item.id === productId);
      
      if (item.quantity === 1) {
        const updatedItems = state.cartItems.filter(item => item.id !== productId);
        
        return {
          ...state,
          cartItems: updatedItems,
          totalQuantity: state.totalQuantity - 1,
          totalPrice: state.totalPrice - item.price,
        };
      } else {
        const updatedItems = state.cartItems.map(item =>
          item.id === productId 
            ? { ...item, quantity: item.quantity - 1 }
            : item
        );
        
        return {
          ...state,
          cartItems: updatedItems,
          totalQuantity: state.totalQuantity - 1,
          totalPrice: state.totalPrice - item.price,
        };
      }
    }
    
    case CART_ACTIONS.REMOVE_ITEM: {
      const { productId } = action.payload;
      const item = state.cartItems.find(item => item.id === productId);
      const updatedItems = state.cartItems.filter(item => item.id !== productId);
      
      return {
        ...state,
        cartItems: updatedItems,
        totalQuantity: state.totalQuantity - (item ? item.quantity : 0),
        totalPrice: state.totalPrice - (item ? item.price * item.quantity : 0),
      };
    }
    
    case CART_ACTIONS.CLEAR_CART: {
      return {
        ...state,
        cartItems: [],
        totalQuantity: 0,
        totalPrice: 0,
      };
    }

    case CART_ACTIONS.SAVE_ORDER_AND_CLEAR: {
      const itemsToSave = state.cartItems.filter(item => item.quantity > 0);
      return {
        ...state,
        orderedItems: itemsToSave,
        cartItems: [],
        totalQuantity: 0,
        totalPrice: 0,
      };
    }

    case CART_ACTIONS.CLEAR_ORDERED_ITEMS: {
      return {
        ...state,
        orderedItems: [],
      };
    }

    // ✅ Load user orders from storage
    case CART_ACTIONS.LOAD_USER_ORDERS: {
      return {
        ...state,
        orderedItems: action.payload.orders || [],
      };
    }

    // ✅ Set current user
    case CART_ACTIONS.SET_CURRENT_USER: {
      return {
        ...state,
        currentUserEmail: action.payload.email,
      };
    }
    
    default:
      return state;
  }
};

// Create Context
const CartContext = createContext();

// Cart Provider Component
export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);
  
  // ✅ Save orders to AsyncStorage whenever orderedItems changes
  useEffect(() => {
    const saveOrdersToStorage = async () => {
      if (state.currentUserEmail && state.orderedItems.length > 0) {
        try {
          const storageKey = `orders_${state.currentUserEmail}`;
          await AsyncStorage.setItem(storageKey, JSON.stringify(state.orderedItems));
          console.log('Orders saved for user:', state.currentUserEmail);
        } catch (error) {
          console.error('Error saving orders:', error);
        }
      }
    };
    
    saveOrdersToStorage();
  }, [state.orderedItems, state.currentUserEmail]);

  // ✅ Load orders for a specific user (call this after login)
  const loadUserOrders = async (email) => {
    try {
      const storageKey = `orders_${email}`;
      const savedOrders = await AsyncStorage.getItem(storageKey);
      
      if (savedOrders) {
        const orders = JSON.parse(savedOrders);
        dispatch({ 
          type: CART_ACTIONS.LOAD_USER_ORDERS, 
          payload: { orders } 
        });
        console.log('Orders loaded for user:', email, orders);
      }
    } catch (error) {
      console.error('Error loading orders:', error);
    }
  };

  // ✅ Set current user (call this after login)
  const setCurrentUser = (email) => {
    dispatch({ 
      type: CART_ACTIONS.SET_CURRENT_USER, 
      payload: { email } 
    });
    // Load orders for this user
    loadUserOrders(email);
  };

  // ✅ Clear user data on logout
  const logoutUser = () => {
    dispatch({ type: CART_ACTIONS.CLEAR_CART });
    dispatch({ type: CART_ACTIONS.CLEAR_ORDERED_ITEMS });
    dispatch({ 
      type: CART_ACTIONS.SET_CURRENT_USER, 
      payload: { email: null } 
    });
  };

  // Action creators
  const addToCart = (product) => {
    dispatch({ type: CART_ACTIONS.ADD_ITEM, payload: { product } });
  };
  
  const incrementItem = (productId) => {
    dispatch({ type: CART_ACTIONS.INCREMENT_ITEM, payload: { productId } });
  };
  
  const decrementItem = (productId) => {
    dispatch({ type: CART_ACTIONS.DECREMENT_ITEM, payload: { productId } });
  };
  
  const removeItem = (productId) => {
    dispatch({ type: CART_ACTIONS.REMOVE_ITEM, payload: { productId } });
  };
  
  const clearCart = () => {
    dispatch({ type: CART_ACTIONS.CLEAR_CART });
  };

  const saveOrderAndClear = () => {
    dispatch({ type: CART_ACTIONS.SAVE_ORDER_AND_CLEAR });
  };

  const clearOrderedItems = () => {
    dispatch({ type: CART_ACTIONS.CLEAR_ORDERED_ITEMS });
  };
  
  const getItemQuantity = (productId) => {
    const item = state.cartItems.find(item => item.id === productId);
    return item ? item.quantity : 0;
  };

  const getTotalItemCount = () => {
    return state.cartItems.reduce((total, item) => total + item.quantity, 0);
  };
  
  const value = {
    ...state,
    addToCart,
    incrementItem,
    decrementItem,
    removeItem,
    clearCart,
    saveOrderAndClear,
    clearOrderedItems,
    getItemQuantity,
    getTotalItemCount,
    setCurrentUser,      // ✅ New: call after login
    loadUserOrders,      // ✅ New: load user orders
    logoutUser,          // ✅ New: call on logout
  };
  
  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

// Custom hook to use cart context
export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export default CartContext;
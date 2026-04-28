import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Storage Keys
const CART_KEY     = '@kopdes_cart';
const WISHLIST_KEY = '@kopdes_wishlist';
const HISTORY_KEY  = '@kopdes_history';

// Utility: Format Currency 
export const formatCurrency = (amount) => {
  return 'Rp ' + Number(amount)
    .toLocaleString('id-ID', { minimumFractionDigits: 0 });
};

//  Utility: Generate Transaction ID 
const generateTxId = () => {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const numbers = '0123456789';
  let id = '';
  for (let i = 0; i < 3; i++)
    id += letters[Math.floor(Math.random() * 26)];
  for (let i = 0; i < 3; i++)
    id += numbers[Math.floor(Math.random() * 10)];
  return id;
};

// Utility: Ensure Unique ID 
const generateUniqueTxId = (history) => {
  let id;
  do {
    id = generateTxId();
  } while (history.some(tx => tx.id === id));
  return id;
};

// Context 
const ShopContext = createContext();

// Provider 
export function ShopProvider({ children }) {
  const [cart, setCart]         = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [history, setHistory]   = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load Data
  useEffect(() => {
    const loadData = async () => {
      try {
        const [cartData, wishlistData, historyData] = await Promise.all([
          AsyncStorage.getItem(CART_KEY),
          AsyncStorage.getItem(WISHLIST_KEY),
          AsyncStorage.getItem(HISTORY_KEY),
        ]);

        if (cartData)     setCart(JSON.parse(cartData));
        if (wishlistData) setWishlist(JSON.parse(wishlistData));
        if (historyData)  setHistory(JSON.parse(historyData));
      } catch (error) {
        console.warn('Gagal memuat data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  // Persist (GLOBAL, bukan di setState) 
  const persist = useCallback(async (key, data) => {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.warn(`Gagal menyimpan ${key}:`, error);
    }
  }, []);

  useEffect(() => {
    if (!isLoading) persist(CART_KEY, cart);
  }, [cart, isLoading, persist]);

  useEffect(() => {
    if (!isLoading) persist(WISHLIST_KEY, wishlist);
  }, [wishlist, isLoading, persist]);

  useEffect(() => {
    if (!isLoading) persist(HISTORY_KEY, history);
  }, [history, isLoading, persist]);


// CART
  const addToCart = useCallback((product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);

      return existing
        ? prev.map(item =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          )
        : [...prev, { ...product, quantity: 1 }];
    });
  }, []);

  const removeFromCart = useCallback((productId) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  }, []);

  const updateQuantity = useCallback((productId, delta) => {
    setCart(prev =>
      prev
        .map(item =>
          item.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter(item => item.quantity > 0)
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const isInCart = useCallback(
    (productId) => cart.some(item => item.id === productId),
    [cart]
  );

  // WISHLIST
  const addToWishlist = useCallback((product) => {
    setWishlist(prev => {
      if (prev.some(item => item.id === product.id)) return prev;
      return [...prev, product];
    });
  }, []);

  const removeFromWishlist = useCallback((productId) => {
    setWishlist(prev => prev.filter(item => item.id !== productId));
  }, []);

  const moveToCart = useCallback((product) => {
    setWishlist(prev => prev.filter(item => item.id !== product.id));
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);

      return existing
        ? prev.map(item =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          )
        : [...prev, { ...product, quantity: 1 }];
    });
  }, []);

  const isInWishlist = useCallback(
    (productId) => wishlist.some(item => item.id === productId),
    [wishlist]
  );

  
  // CHECKOUT & HISTORY

  const checkout = useCallback(() => {
    if (cart.length === 0) return null;

    const txId = generateUniqueTxId(history);

    const transaction = {
      id: txId,
      date: new Date().toISOString(),
      items: cart.map(item => ({ ...item })),
      total: cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
      itemCount: cart.reduce((sum, item) => sum + item.quantity, 0),
    };

    setHistory(prev => [transaction, ...prev]);
    setCart([]);

    return txId;
  }, [cart, history]);

  const getTransaction = useCallback(
    (txId) => history.find(tx => tx.id === txId) ?? null,
    [history]
  );


  // DERIVED VALUES

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const cartTotalFormatted = useMemo(
    () => formatCurrency(cartTotal),
    [cartTotal]
  );

  //Context Value
  const value = useMemo(() => ({
    cart,
    wishlist,
    history,
    isLoading,

    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    isInCart,

    cartCount,
    cartTotal,
    cartTotalFormatted,

    addToWishlist,
    removeFromWishlist,
    moveToCart,
    isInWishlist,

    checkout,
    getTransaction,

    formatCurrency,
  }), [
    cart, wishlist, history, isLoading,
    addToCart, removeFromCart, updateQuantity, clearCart, isInCart,
    cartCount, cartTotal, cartTotalFormatted,
    addToWishlist, removeFromWishlist, moveToCart, isInWishlist,
    checkout, getTransaction,
  ]);

  if (isLoading) {
    return <Text>Loading...</Text>;
  }

  return (
    <ShopContext.Provider value={value}>
      {children}
    </ShopContext.Provider>
  );
}

// Hook 
export function useShop() {
  const context = useContext(ShopContext);
  if (!context) {
    throw new Error('useShop() harus dipakai di dalam ShopProvider');
  }
  return context;
}
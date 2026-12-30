import { createContext, useState, useEffect, useCallback, useMemo } from 'react';
import { toast } from 'react-toastify';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';

export const CartContext = createContext(null);

const GUEST_CART_KEY = 'techstore_guest_cart';
const FREE_SHIPPING_THRESHOLD = 50000;
const FLAT_SHIPPING_COST = 500;

const readGuestCart = () => {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const writeGuestCart = (items) => {
  try {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
};

const computeGuestSummary = (items) => {
  let subtotal = 0;
  let productSavings = 0;
  let itemCount = 0;

  const formattedItems = items.map((item) => {
    const p = item.product;
    const unitPrice =
      p.discountPrice && p.discountPrice > 0 && p.discountPrice < p.price
        ? p.discountPrice
        : p.price;
    const lineTotal = Number((unitPrice * item.quantity).toFixed(2));
    subtotal += lineTotal;
    productSavings += Number(((p.price - unitPrice) * item.quantity).toFixed(2));
    itemCount += item.quantity;

    return {
      ...item,
      product: { ...p, unitPrice },
      lineTotal,
    };
  });

  subtotal = Number(subtotal.toFixed(2));
  productSavings = Number(productSavings.toFixed(2));
  const shippingCost =
    subtotal === 0 ? 0 : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_COST;
  const totalAmount = Number((subtotal + shippingCost).toFixed(2));

  return {
    items: formattedItems,
    itemCount,
    subtotal,
    productSavings,
    shippingCost,
    totalAmount,
  };
};

export function CartProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const [cart, setCart] = useState({
    items: [],
    itemCount: 0,
    subtotal: 0,
    productSavings: 0,
    shippingCost: 0,
    totalAmount: 0,
  });
  const [wishlist, setWishlist] = useState([]);
  const [cartLoading, setCartLoading] = useState(false);

  const loadAuthenticatedState = useCallback(async () => {
    setCartLoading(true);
    try {
      const guestItems = readGuestCart();
      let cartRes;
      if (guestItems.length > 0) {
        const mergePayload = guestItems.map((i) => ({
          productId: i.product._id,
          quantity: i.quantity,
          selectedVariants: i.selectedVariants || {},
        }));
        cartRes = await api.post('/cart/merge', { items: mergePayload });
        localStorage.removeItem(GUEST_CART_KEY);
      } else {
        cartRes = await api.get('/cart');
      }
      setCart(cartRes.data.cart);

      const wishRes = await api.get('/wishlist');
      setWishlist(wishRes.data.wishlist || []);
    } catch {
      // keep existing state on transient error
    } finally {
      setCartLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (user) {
      loadAuthenticatedState();
    } else {
      const guestItems = readGuestCart();
      setCart(computeGuestSummary(guestItems));
      setWishlist([]);
    }
  }, [user, authLoading, loadAuthenticatedState]);

  const addToCart = async (product, quantity = 1, selectedVariants = {}) => {
    if (!product || product.stock < 1) {
      toast.error('This product is out of stock');
      return;
    }

    if (user) {
      try {
        const { data } = await api.post('/cart', {
          productId: product._id,
          quantity,
          selectedVariants,
        });
        setCart(data.cart);
        toast.success(`${product.name} added to cart`);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Could not add to cart');
      }
      return;
    }

    // Guest cart in localStorage
    const guestItems = readGuestCart();
    const idx = guestItems.findIndex((i) => i.product._id === product._id);
    if (idx > -1) {
      const nextQty = guestItems[idx].quantity + quantity;
      if (nextQty > product.stock) {
        toast.error(`Only ${product.stock} unit(s) available in stock`);
        return;
      }
      guestItems[idx].quantity = nextQty;
      if (Object.keys(selectedVariants).length > 0) {
        guestItems[idx].selectedVariants = selectedVariants;
      }
    } else {
      guestItems.push({
        product: {
          _id: product._id,
          name: product.name,
          slug: product.slug,
          brand: product.brand,
          SKU: product.SKU,
          price: product.price,
          discountPrice: product.discountPrice,
          images: product.images,
          stock: product.stock,
        },
        quantity: Math.min(product.stock, quantity),
        selectedVariants,
      });
    }
    writeGuestCart(guestItems);
    setCart(computeGuestSummary(guestItems));
    toast.success(`${product.name} added to cart`);
  };

  const updateQuantity = async (productId, quantity) => {
    if (user) {
      try {
        const { data } = await api.put(`/cart/${productId}`, { quantity });
        setCart(data.cart);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to update quantity');
      }
      return;
    }

    const guestItems = readGuestCart();
    const idx = guestItems.findIndex((i) => i.product._id === productId);
    if (idx === -1) return;

    if (quantity <= 0) {
      guestItems.splice(idx, 1);
    } else if (quantity > guestItems[idx].product.stock) {
      toast.error(`Only ${guestItems[idx].product.stock} unit(s) available`);
      return;
    } else {
      guestItems[idx].quantity = quantity;
    }

    writeGuestCart(guestItems);
    setCart(computeGuestSummary(guestItems));
  };

  const removeFromCart = async (productId) => {
    if (user) {
      try {
        const { data } = await api.delete(`/cart/${productId}`);
        setCart(data.cart);
        toast.info('Item removed from cart');
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to remove item');
      }
      return;
    }

    const guestItems = readGuestCart().filter((i) => i.product._id !== productId);
    writeGuestCart(guestItems);
    setCart(computeGuestSummary(guestItems));
    toast.info('Item removed from cart');
  };

  const clearCart = async () => {
    if (user) {
      try {
        const { data } = await api.delete('/cart');
        setCart(data.cart);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to clear cart');
      }
      return;
    }

    localStorage.removeItem(GUEST_CART_KEY);
    setCart(computeGuestSummary([]));
  };

  const wishlistIds = useMemo(() => wishlist.map((p) => p._id), [wishlist]);

  const toggleWishlist = async (productId) => {
    if (!user) {
      toast.info('Please sign in to save items to your wishlist');
      return;
    }
    try {
      if (wishlistIds.includes(productId)) {
        const { data } = await api.delete(`/wishlist/${productId}`);
        setWishlist(data.wishlist || []);
        toast.info('Removed from wishlist');
      } else {
        const { data } = await api.post(`/wishlist/${productId}`);
        setWishlist(data.wishlist || []);
        toast.success('Added to wishlist');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Wishlist update failed');
    }
  };

  const moveWishlistToCart = async (product) => {
    await addToCart(product, 1);
    if (user && wishlistIds.includes(product._id)) {
      const { data } = await api.delete(`/wishlist/${product._id}`);
      setWishlist(data.wishlist || []);
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        cartItems: cart.items || [],
        cartCount: cart.itemCount || 0,
        cartLoading,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        refreshCart: loadAuthenticatedState,
        wishlist,
        wishlistIds,
        toggleWishlist,
        moveWishlistToCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

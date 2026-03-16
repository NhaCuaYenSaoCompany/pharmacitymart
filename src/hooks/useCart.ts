/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect, useCallback } from "react";
import { orderApi } from "~/apis/order-api/order-api";
import type { CreateOrderDto } from "~/apis/order-api/dto/create-order";
import { PaymentMethod as ApiPaymentMethod } from "~/apis/order-api/dto/create-order";
import { useAuth } from "~/contexts/AuthContext";
import { AUTH_STORAGE_KEY } from "~/constants/storage";
import type { Cart, CartItem, CheckoutFormData } from "~/types/Cart";
import { PaymentMethod as CheckoutPaymentMethod } from "~/types/Payment";
import type { Product } from "~/types/Product";
import type { ProductVariant } from "~/types/ProductVariant";

const CART_STORAGE_KEY = "pharmacy_mart_cart";
const SHIPPING_FEE = 0; // $0 shipping fee

const createEmptyCart = (): Cart => ({
  items: [],
  subtotal: 0,
  shippingFee: 0,
  discountAmount: 0,
  totalAmount: 0,
  itemCount: 0,
});

const calculateCartTotals = (items: CartItem[]): Omit<Cart, "items"> => {
  const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const shippingFee = itemCount > 0 ? SHIPPING_FEE : 0;
  const discountAmount = 0; // Can add discount logic later
  const totalAmount = subtotal + shippingFee - discountAmount;

  return {
    subtotal,
    shippingFee,
    discountAmount,
    totalAmount,
    itemCount,
  };
};

const generateCartItemId = (
  product: Product,
  variant: ProductVariant | null
): string => {
  return `${product.id}_${variant?.id || "default"}`;
};

export const useCart = () => {
  const [cart, setCart] = useState<Cart>(createEmptyCart());
  const [isLoading, setIsLoading] = useState(true);
  const { token } = useAuth();

  // Load cart from localStorage
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        const parsedCart: Cart = JSON.parse(savedCart);
        setCart(parsedCart);
      }
    } catch (error) {
      console.error("Error loading cart from localStorage:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Save cart to localStorage
  const saveCartToStorage = useCallback((cartData: Cart) => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartData));
    } catch (error) {
      console.error("Error saving cart to localStorage:", error);
    }
  }, []);

  // Update cart and save to storage
  const updateCart = useCallback(
    (items: CartItem[]) => {
      const totals = calculateCartTotals(items);
      const newCart: Cart = {
        items,
        ...totals,
      };
      setCart(newCart);
      saveCartToStorage(newCart);
    },
    [saveCartToStorage]
  );

  // Add item to cart
  const addToCart = useCallback(
    (
      product: Product,
      quantity: number = 1,
      variant: ProductVariant | null = null
    ) => {
      const cartItemId = generateCartItemId(product, variant);
      const unitPrice = variant?.price || product.price;

      setCart((currentCart) => {
        const existingItemIndex = currentCart.items.findIndex(
          (item) => item.id === cartItemId
        );

        let newItems: CartItem[];

        if (existingItemIndex >= 0) {
          // Update existing item
          newItems = currentCart.items.map((item, index) => {
            if (index === existingItemIndex) {
              const newQuantity = item.quantity + quantity;
              return {
                ...item,
                quantity: newQuantity,
                totalPrice: newQuantity * unitPrice,
              };
            }
            return item;
          });
        } else {
          // Add new item
          const newItem: CartItem = {
            id: cartItemId,
            product,
            variant,
            quantity,
            unitPrice,
            totalPrice: quantity * unitPrice,
          };
          newItems = [...currentCart.items, newItem];
        }

        const totals = calculateCartTotals(newItems);
        const newCart: Cart = {
          items: newItems,
          ...totals,
        };

        saveCartToStorage(newCart);
        return newCart;
      });
    },
    [saveCartToStorage]
  );

  // Remove item from cart
  const removeFromCart = useCallback(
    (cartItemId: string) => {
      setCart((currentCart) => {
        const newItems = currentCart.items.filter(
          (item) => item.id !== cartItemId
        );
        const totals = calculateCartTotals(newItems);
        const newCart: Cart = {
          items: newItems,
          ...totals,
        };

        saveCartToStorage(newCart);
        return newCart;
      });
    },
    [saveCartToStorage]
  );

  // Update item quantity
  const updateQuantity = useCallback(
    (cartItemId: string, newQuantity: number) => {
      if (newQuantity <= 0) {
        removeFromCart(cartItemId);
        return;
      }

      setCart((currentCart) => {
        const newItems = currentCart.items.map((item) => {
          if (item.id === cartItemId) {
            return {
              ...item,
              quantity: newQuantity,
              totalPrice: newQuantity * item.unitPrice,
            };
          }
          return item;
        });

        const totals = calculateCartTotals(newItems);
        const newCart: Cart = {
          items: newItems,
          ...totals,
        };

        saveCartToStorage(newCart);
        return newCart;
      });
    },
    [saveCartToStorage, removeFromCart]
  );

  // Clear cart
  const clearCart = useCallback(() => {
    const emptyCart = createEmptyCart();
    setCart(emptyCart);
    saveCartToStorage(emptyCart);
  }, [saveCartToStorage]);

  // Get item quantity in cart
  const getItemQuantity = useCallback(
    (product: Product, variant: ProductVariant | null = null): number => {
      const cartItemId = generateCartItemId(product, variant);
      const item = cart.items.find((item) => item.id === cartItemId);
      return item?.quantity || 0;
    },
    [cart.items]
  );

  // Check if item is in cart
  const isInCart = useCallback(
    (product: Product, variant: ProductVariant | null = null): boolean => {
      return getItemQuantity(product, variant) > 0;
    },
    [getItemQuantity]
  );

  // API call for checkout
  const submitOrder = useCallback(
    async (
      checkoutData: CheckoutFormData
    ): Promise<{ success: boolean; orderId?: string; error?: string }> => {
      let accessToken = token?.accessToken;

      if (!accessToken && typeof window !== "undefined") {
        try {
          const stored = localStorage.getItem(AUTH_STORAGE_KEY);
          if (stored) {
            const parsed = JSON.parse(stored);
            accessToken = parsed?.token?.accessToken;
          }
        } catch (error) {
          console.error("Failed to read auth token from storage", error);
        }
      }

      if (!accessToken) {
        return {
          success: false,
          error: "Authentication required. Please log in.",
        };
      }

      try {
        // Prepare order data for API
        const mapPaymentMethodToApi = (
          method?: CheckoutPaymentMethod
        ): ApiPaymentMethod => {
          if (method === CheckoutPaymentMethod.COD) {
            return ApiPaymentMethod.COD;
          }

          if (method === CheckoutPaymentMethod.POINTS) {
            return ApiPaymentMethod.POINTS;
          }

          if (method === CheckoutPaymentMethod.BANK_TRANSFER) {
            return ApiPaymentMethod.PAYMENT;
          }

          return ApiPaymentMethod.COD;
        };

        const orderPayload: CreateOrderDto = {
          customerInfo: {
            fullName: checkoutData.customerInfo.fullName,
            email: checkoutData.customerInfo.email,
            phone: checkoutData.customerInfo.phone,
            note: checkoutData.customerInfo.note,
          },
          shippingAddress: {
            addressLine: checkoutData.shippingAddress.addressLine,
            ward: checkoutData.shippingAddress.ward,
            district: checkoutData.shippingAddress.district,
            province: checkoutData.shippingAddress.province,
            postalCode: checkoutData.shippingAddress.postalCode,
          },
          items: cart.items.map((item) => ({
            productId: Number(item.product.id),
            variantId: item.variant?.id ? Number(item.variant.id) : undefined,
            productName: item.product.name,
            quantity: Number(item.quantity),
            unitPrice: Number(item.unitPrice),
            totalPrice: Number(item.totalPrice),
          })),
          subtotal: Number(cart.subtotal),
          shippingFee: Number(cart.shippingFee),
          discountAmount: Number(cart.discountAmount),
          totalAmount: Number(cart.totalAmount),
          paymentMethod: mapPaymentMethodToApi(checkoutData.paymentMethod),
        };

        // Call API to create order
        const response = await orderApi.createOrder(orderPayload, accessToken);

        // Check if response indicates success
        if (response) {
          // Clear cart after successful order
          clearCart();

          // Generate order ID (you might want to get this from API response)
          const orderId = `ORD-${Date.now()}`;

          return { success: true, orderId };
        } else {
          return {
            success: false,
            error: "Failed to create order. Please try again.",
          };
        }
      } catch (error: any) {
        console.error("Order submission error:", error);

        // Handle different types of errors
        let errorMessage =
          "An error occurred while placing the order. Please try again.";

        if (error?.response?.data?.message) {
          errorMessage = error.response.data.message;
        } else if (error?.message) {
          errorMessage = error.message;
        }

        return { success: false, error: errorMessage };
      }
    },
    [cart, clearCart]
  );

  return {
    cart,
    isLoading,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getItemQuantity,
    isInCart,
    submitOrder,
  };
};

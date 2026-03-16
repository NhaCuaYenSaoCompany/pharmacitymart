'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { useCart } from '~/hooks/useCart';
import type { Cart, CartItem, CheckoutFormData } from '~/types/Cart';
import type { Product } from '~/types/Product';
import type { ProductVariant } from '~/types/ProductVariant';

interface CartContextType {
  cart: Cart;
  isLoading: boolean;
  addToCart: (product: Product, quantity?: number, variant?: ProductVariant | null) => void;
  removeFromCart: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, newQuantity: number) => void;
  clearCart: () => void;
  getItemQuantity: (product: Product, variant?: ProductVariant | null) => number;
  isInCart: (product: Product, variant?: ProductVariant | null) => boolean;
  submitOrder: (checkoutData: CheckoutFormData) => Promise<{ success: boolean; orderId?: string; error?: string }>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

interface CartProviderProps {
  children: ReactNode;
}

export const CartProvider = ({ children }: CartProviderProps) => {
  const cartHook = useCart();
  
  return (
    <CartContext.Provider value={cartHook}>
      {children}
    </CartContext.Provider>
  );
};

export const useCartContext = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCartContext must be used within a CartProvider');
  }
  return context;
};
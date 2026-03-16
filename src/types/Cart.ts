import type { Product } from './Product';
import type { ProductVariant } from './ProductVariant';
import type { PaymentMethod } from './Payment';

export interface CartItem {
  id: string; // unique identifier for cart item
  product: Product;
  variant: ProductVariant | null;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface Cart {
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  discountAmount: number;
  totalAmount: number;
  itemCount: number;
}

export interface CheckoutFormData {
  customerInfo: {
    fullName: string;
    phone: string;
    email: string;
    note?: string;
  };
  shippingAddress: {
    addressLine: string;
    ward: string;
    district: string;
    province: string;
    postalCode?: string;
  };
  paymentMethod?: PaymentMethod;
}
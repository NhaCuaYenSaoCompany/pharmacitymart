export enum PaymentMethod {
  COD = "cod",
  POINTS = "points",
  PAYMENT = "payment",
}

export interface CreateOrderItemDto {
  productId: number;

  variantId?: number;

  productName: string;

  quantity: number;

  unitPrice: number;

  totalPrice: number;
}

export interface CreateShippingAddressDto {
  addressLine: string;

  ward: string;

  district: string;

  province: string;

  postalCode?: string;
}

export interface CreateCustomerInfoDto {
  fullName: string;

  email: string;

  phone: string;

  note?: string;

  dateOfBirth?: string;

  gender?: string;
}

export interface CreateOrderDto {
  customerInfo: CreateCustomerInfoDto;

  shippingAddress: CreateShippingAddressDto;

  items: CreateOrderItemDto[];

  subtotal: number;

  shippingFee?: number;

  discountAmount?: number;

  totalAmount: number;

  paymentMethod: PaymentMethod;
}

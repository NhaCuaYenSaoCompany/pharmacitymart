"use client";

import Image from "next/image";
import { QuantityControl } from "~/components/quantity-control/quantity-control";
import { CartItem as CartItemType } from "~/types/Cart";
import { useCartContext } from "~/contexts/CartContext";
import { useLocale } from "next-intl";
import { formatCurrency } from "~/utils/format-currency";

interface CartItemProps {
  cartItem: CartItemType;
}

export function CartItem({ cartItem }: CartItemProps) {
  const { removeFromCart, updateQuantity } = useCartContext();
  const locale = useLocale();

  const handleRemove = () => {
    removeFromCart(cartItem.id);
  };

  const handleQuantityChange = (newQuantity: number) => {
    updateQuantity(cartItem.id, newQuantity);
  };

  return (
    <div>
      <div className="flex gap-4">
        <div
          className="w-[120px] h-[110px] p-2 rounded-lg flex items-center justify-center shrink-0"
          style={{ border: "1px solid var(--color-primary)" }}
        >
          <picture>
            <Image
              src={cartItem.product.thumbnailUrl}
              alt={cartItem.product.name}
              width={90}
              height={45}
              className="w-full h-full object-contain"
            ></Image>
          </picture>
        </div>

        <div className="w-full">
          <div className="flex items-center justify-between">
            <p className="font-bold text-[18px]">{cartItem.product.name}</p>

            <button onClick={handleRemove} className="hover:text-red-500 transition-colors">
              <picture>
                <Image
                  src={"/images/times-icon.svg"}
                  alt="delete"
                  width={24}
                  height={24}
                  className="w-4 h-4"
                ></Image>
              </picture>
            </button>
          </div>
          <p className="bg-primary px-2 py-0.1 rounded-lg w-fit text-white text-[14px] mt-2">
            {cartItem.product.dosage} mg
          </p>
          <div className="flex items-center justify-between mt-2">
            <div>
              <p className="font-semibold text-primary">
                {formatCurrency(cartItem.unitPrice, locale)} x {cartItem.quantity}
              </p>
              <p className="font-bold text-[18px] text-primary">
                {formatCurrency(cartItem.totalPrice, locale)}
              </p>
            </div>
            <QuantityControl
              value={cartItem.quantity}
              onChange={handleQuantityChange}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

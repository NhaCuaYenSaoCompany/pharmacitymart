"use client";

import Image from "next/image";
import { CartItem } from "~/types/Cart";
import { useLocale } from "next-intl";
import { formatCurrency } from "~/utils/format-currency";

interface ProductItemCardProps {
  cartItem: CartItem;
}

export function ProductItemCard({ cartItem }: ProductItemCardProps) {
  const locale = useLocale();
  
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
            <span className="text-gray-600 text-sm">x{cartItem.quantity}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

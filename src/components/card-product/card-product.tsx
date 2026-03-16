'use client';

import Image from "next/image";
import { useState } from "react";
import { Product } from "~/types/Product";
import { useCartContext } from "~/contexts/CartContext";
import { showToast } from "~/components/toast/toast";
import { Link } from "~/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { formatCurrency } from "~/utils/format-currency";

interface CardProductProps {
  product: Product;
}

export function CardProduct({ product }: CardProductProps) {
  const { addToCart, isInCart, getItemQuantity } = useCartContext();
  const [isAdding, setIsAdding] = useState(false);
  const locale = useLocale();
  const t = useTranslations('common');
  
  const handleAddToCart = async () => {
    setIsAdding(true);
    try {
      addToCart(product, 1);
      showToast(`Added ${product.name} to cart`, 'success');
    } finally {
      setIsAdding(false);
    }
  };

  const itemQuantity = getItemQuantity(product);
  const isItemInCart = isInCart(product);

  return (
    <div
      className="rounded-lg p-4"
      style={{
        border: "1px solid #B2DDFF",
      }}
    >
      <div>
        <Link href={`/product/${product.slug}`}>
          <picture>
            <Image
              src={product.thumbnailUrl}
              width={157}
              height={51}
              quality={75}
              alt={product.name}
            />
          </picture>
        </Link>
      </div>

      <Link
        href={`/product/${product.slug}`}
        className="inline-block mt-4 text-[18px] font-semibold"
      >
        {product.name.length > 20 ? product.name.slice(0, 20) + "..." : product.name}
      </Link>

      <p className="mt-2 text-primary text-[18px]">
        <span className="font-bold">{formatCurrency(product.price, locale)}</span> {t('per_piece')}
      </p>

      <span className="block rounded-lg w-fit mt-2 p-1 text-[#535862] bg-[#D5D7DA]">
        {product.dosage}mg
      </span>

      <button 
        onClick={handleAddToCart}
        disabled={isAdding}
        className="w-full mt-4 py-2 px-8 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
      >
        {isAdding ? "Adding..." : isItemInCart ? `In cart (${itemQuantity})` : "Cart"}
      </button>
    </div>
  );
}

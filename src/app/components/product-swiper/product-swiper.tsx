"use client";

import { Swiper, SwiperSlide } from "swiper/react";

// Import Swiper styles
import "swiper/css";

import { Autoplay } from "swiper/modules";
import { CardProduct } from "~/components/card-product/card-product";
import { Product } from "~/types/Product";

interface ProductSwiperProps {
  products: Product[];
}

export function ProductSwiper({ products }: ProductSwiperProps) {
  // Use API products or fallback to mock data if no products available
  const displayProducts = products.length > 0 ? products : [];

  return (
    <div>
      {displayProducts.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500">No products available</p>
        </div>
      ) : (
        <Swiper
          autoplay={{ delay: 3000 }}
          loop={displayProducts.length > 1}
          slidesPerView={2}
          spaceBetween={16}
          modules={[Autoplay]}
        >
          {displayProducts.map((product) => (
            <SwiperSlide key={product.id}>
              <CardProduct product={product} />
            </SwiperSlide>
          ))}
        </Swiper>
      )}
    </div>
  );
}

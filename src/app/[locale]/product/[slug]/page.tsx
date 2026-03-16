'use client';

import { useLocale } from "next-intl";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { productApi } from "~/apis/product-api/product-api";
import { ContactSection } from "~/app/components/contact-section/contact-section";
import { CardStep } from "~/components/card-step/card-step";
import { Container } from "~/components/container/container";
import { Divider } from "~/components/divider/divider";
import { showToast } from "~/components/toast/toast";
import { useCartContext } from "~/contexts/CartContext";
import { Link } from "~/i18n/navigation";
import { Product } from "~/types/Product";
import { formatCurrency } from "~/utils/format-currency";

export default function ProductDetail() {
  const params = useParams();
  const locale = useLocale();
  const slug = params.slug as string;
  
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch product by slug
  useEffect(() => {
    const fetchProduct = async () => {
      if (!slug) {
        setError('Product slug is required');
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);
        
        const response = await productApi.getBySlug(slug, locale);
        
        if (response && response.data) {
          setProduct(response.data);
        } else {
          setError('Product not found');
          showToast('Product not found', 'error');
        }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (error: any) {
        console.error('Failed to fetch product:', error);
        
        let errorMessage = 'Failed to load product';
        if (error?.response?.status === 404) {
          errorMessage = 'Product not found';
        } else if (error?.response?.data?.message) {
          errorMessage = error.response.data.message;
        } else if (error?.message) {
          errorMessage = error.message;
        }
        
        setError(errorMessage);
        showToast(errorMessage, 'error');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProduct();
  }, [slug, locale]);

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-gray-500">Loading product...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-red-500 mb-4">{error || 'Product not found'}</p>
          <Link 
            href="/" 
            className="bg-primary text-white px-6 py-3 rounded-lg hover:bg-primary/90 transition-all"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }
  return (
    <div>
      <section>
        <Container>
          <div>
            <div>
              {/* Main Thumbnail */}
              <picture>
                <Image
                  src={product.thumbnailUrl}
                  alt={product.name}
                  width={398}
                  height={135}
                  quality={75}
                ></Image>
              </picture>
              {/* Item */}
              {/* <div>
                <div className="flex items-center gap-4">
                  {product.images.map((imageUrl, index) => (
                    <button
                      key={index}
                      className="w-20 h-20 rounded-lg"
                      style={{
                        border: "1px solid var(--color-primary)",
                      }}
                    >
                      <picture>
                        <Image
                          src={imageUrl}
                          alt={product.name}
                          width={80}
                          height={80}
                        />
                      </picture>
                    </button>
                  ))}
                </div>
              </div> */}
            </div>

            <div className="mt-4">
              <h1 className="text-[24px] font-bold">{product.name}</h1>
              <p className="mt-2 text-[18px] font-bold text-primary">
                {formatCurrency(product.price, locale)}
              </p>
              <p className="mt-2 px-2 py-0.5 rounded-lg bg-gray-200 inline-block">
                {product.dosage} mg
              </p>
            </div>

            <Divider className="my-4" />

            <div
              dangerouslySetInnerHTML={{ __html: product.description }}
            ></div>
          </div>
        </Container>
      </section>

      <section className="mt-8">
        <Container>
          <div className="flex flex-col gap-8 items-center justify-center">
            <div>
              <CardStep
                iconSrc="/images/icon-1.svg"
                title="100% Authentic"
              ></CardStep>
            </div>
            <div>
              <CardStep
                iconSrc="/images/icon-2.svg"
                title="Non-Animal Origin"
              ></CardStep>
            </div>
            <div>
              <CardStep
                iconSrc="/images/icon-3.svg"
                title="Cold Chain Delivery"
              ></CardStep>
            </div>
          </div>
        </Container>
      </section>

      <section className="mt-4">
        <Container>
          <ContactSection />
        </Container>
      </section>

      <AddToCartSection product={product} />
    </div>
  );
}

// Add to Cart Section Component
interface AddToCartSectionProps {
  product: Product;
}

function AddToCartSection({ product }: AddToCartSectionProps) {
  const { addToCart, isInCart, getItemQuantity } = useCartContext();
  const [isAdding, setIsAdding] = useState(false);
  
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
    <section>
      <div className="fixed bottom-10 left-4 right-4 flex gap-2">
        <button
          onClick={handleAddToCart}
          disabled={isAdding}
          className="flex-1 py-4 px-4 text-center text-white font-semibold bg-primary rounded-2xl hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {isAdding ? "Adding..." : isItemInCart ? `Add More (${itemQuantity} in cart)` : "Add to Cart"}
        </button>
        
        {isItemInCart && (
          <Link
            href="/cart"
            className="py-4 px-6 text-center text-primary font-semibold bg-white border-2 border-primary rounded-2xl hover:bg-gray-50 transition-all"
          >
            View Cart
          </Link>
        )}
      </div>
    </section>
  );
}

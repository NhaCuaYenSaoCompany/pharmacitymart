"use client";

import { useLocale, useTranslations } from "next-intl";
import { CartItem } from "~/components/cart-item/cart-item";
import { Container } from "~/components/container/container";
import { Divider } from "~/components/divider/divider";
import { useCartContext } from "~/contexts/CartContext";
import { Link } from "~/i18n/navigation";
import { formatCurrency } from "~/utils/format-currency";

export default function Cart() {
  const t = useTranslations();
  const locale = useLocale();
  const { cart, isLoading, clearCart } = useCartContext();

  if (isLoading) {
    return (
      <div className="bg-[#f5faff] min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>{t('cart.loading')}</p>
        </div>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="bg-[#f5faff] min-h-screen">
        <Container>
          <div className="flex flex-col items-center justify-center py-20">
            <div className="text-center">
              <div className="mb-6">
                <svg
                  className="w-24 h-24 mx-auto text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1"
                    d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-1.5 6M7 13l-1.5 6m0 0h9m-9 0h9M17 13v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-6"
                  />
                </svg>
              </div>
              <h2 className="text-2xl font-semibold mb-4">{t('cart.empty_title')}</h2>
              <p className="text-gray-600 mb-6">
                {t('cart.empty_description')}
              </p>
              <Link
                href="/"
                className="bg-primary text-white px-8 py-3 rounded-lg hover:bg-primary/90 transition-colors"
              >
                {t('cart.continue_shopping')}
              </Link>
            </div>
          </div>
        </Container>
      </div>
    );
  }

  return (
    <div className="bg-[#f5faff] min-h-screen">
      <section>
        <Container>
          <div className="pb-32">
            <div className="flex items-center justify-between mb-6">
              <p className="text-2xl font-semibold">
                {t('cart.title')} ({cart.itemCount} {cart.itemCount === 1 ? t('cart.item') : t('cart.items')})
              </p>
              <button
                onClick={clearCart}
                className="text-red-500 hover:text-red-700 text-sm font-medium"
              >
                {t('cart.clear_all')}
              </button>
            </div>
            <div className="mt-4">
              {/* Cart list */}
              <div className="flex flex-col gap-4">
                {/* CartItem */}
                {cart.items.map((item) => {
                  return (
                    <div key={item.id}>
                      <CartItem cartItem={item} />
                      <Divider className="mt-4" />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section>
        <div className="fixed bg-white bottom-0 left-0 right-0 p-4 rounded-tl-3xl rounded-tr-3xl shadow-lg">
          <Container>
            <div className="space-y-2 mb-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">{t('cart.subtotal')}</span>
                <span className="font-semibold">
                  {formatCurrency(cart.subtotal, locale)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">{t('cart.shipping')}</span>
                <span className="font-semibold">
                  {formatCurrency(cart.shippingFee, locale)}
                </span>
              </div>
              {cart.discountAmount > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">{t('cart.discount')}</span>
                  <span className="font-semibold text-green-600">
                    -{formatCurrency(cart.discountAmount, locale)}
                  </span>
                </div>
              )}
              <Divider className="my-2" />
              <div className="flex items-center justify-between">
                <p className="text-[24px] font-bold">{t('cart.total')} </p>
                <span className="font-bold text-primary text-[24px]">
                  {formatCurrency(cart.totalAmount, locale)}
                </span>
              </div>
            </div>
            <Link
              href="/checkout"
              className="inline-block w-full text-center text-white font-semibold bg-primary rounded-2xl py-3 hover:bg-primary/90 transition-colors"
            >
              {t('cart.checkout')} ({cart.itemCount}{" "}
              {cart.itemCount === 1 ? t('cart.item') : t('cart.items')})
            </Link>
          </Container>
        </div>
      </section>
    </div>
  );
}

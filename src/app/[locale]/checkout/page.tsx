"use client";

import { useState, useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Container } from "~/components/container/container";
import { Divider } from "~/components/divider/divider";
import { ProductItemCard } from "~/components/product-item-card/product-item-card";
import { useCartContext } from "~/contexts/CartContext";
import { useAuth } from "~/contexts/AuthContext";
import { showToast } from "~/components/toast/toast";
import type { CheckoutFormData } from "~/types/Cart";
import { Link, useRouter } from "~/i18n/navigation";
import { PaymentQrPopup } from "~/components/payment-qr-popup/payment-qr-popup";
import { formatCurrency } from "~/utils/format-currency";
import { PaymentMethod } from "~/types/Payment";

export default function Checkout() {
  const { cart, submitOrder } = useCartContext();
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations();

  const [formData, setFormData] = useState<CheckoutFormData>({
    customerInfo: {
      fullName: "",
      phone: "",
      email: "",
      note: "",
    },
    shippingAddress: {
      addressLine: "",
      ward: "",
      district: "",
      province: "",
      postalCode: "",
    },
    paymentMethod: undefined,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showQrPopup, setShowQrPopup] = useState(false);
  const [hasAuthRedirected, setHasAuthRedirected] = useState(false);
  const availablePoints = Math.max(
    0,
    (user?.referralRewardPoints ?? 0) - (user?.referralRewardRedeemedPoints ?? 0)
  );
  const canUsePoints = availablePoints >= cart.totalAmount && cart.totalAmount > 0;

  // Redirect if cart is empty
  useEffect(() => {
    if (cart.items.length === 0) {
      router.push("/cart");
    }
  }, [cart.items.length, router]);

  useEffect(() => {
    if (isLoading || user || hasAuthRedirected) return;

    showToast(t("auth.login_required"), "error");
    setHasAuthRedirected(true);
    router.replace("/auth/login?redirect=/checkout");
  }, [isLoading, user, router, hasAuthRedirected, t]);

  useEffect(() => {
    if (!user?.email) return;

    setFormData((prev) => {
      if (prev.customerInfo.email) {
        return prev;
      }

      return {
        ...prev,
        customerInfo: {
          ...prev.customerInfo,
          email: user.email,
        },
      };
    });
  }, [user?.email]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Validate customer info
    if (!formData.customerInfo.fullName.trim()) {
      newErrors.fullName = "Please enter full name";
    }
    if (!formData.customerInfo.phone.trim()) {
      newErrors.phone = "Please enter phone number";
    } else if (
      !/^[0-9]{10,11}$/.test(formData.customerInfo.phone.replace(/\s/g, ""))
    ) {
      newErrors.phone = "Invalid phone number";
    }
    if (!formData.customerInfo.email.trim()) {
      newErrors.email = "Please enter email";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.customerInfo.email)
    ) {
      newErrors.email = "Invalid email address";
    }

    // Validate shipping address
    if (!formData.shippingAddress.addressLine.trim()) {
      newErrors.addressLine = "Please enter address";
    }
    if (!formData.shippingAddress.ward.trim()) {
      newErrors.ward = "Please enter ward";
    }
    if (!formData.shippingAddress.district.trim()) {
      newErrors.district = "Please enter district";
    }
    if (!formData.shippingAddress.province.trim()) {
      newErrors.province = "Please enter province/city";
    }

    // Validate payment method
    if (!formData.paymentMethod) {
      newErrors.paymentMethod = t("payment.select_method");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: string, value: string) => {
    const fieldParts = field.split(".");

    if (fieldParts.length === 2) {
      const [section, key] = fieldParts;
      
      if (section === 'customerInfo') {
        setFormData((prev) => ({
          ...prev,
          customerInfo: {
            ...prev.customerInfo,
            [key]: value,
          },
        }));
      } else if (section === 'shippingAddress') {
        setFormData((prev) => ({
          ...prev,
          shippingAddress: {
            ...prev.shippingAddress,
            [key]: value,
          },
        }));
      }
    }

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      showToast(t("auth.login_required"), "error");
      router.push("/auth/login?redirect=/checkout");
      return;
    }

    if (!validateForm()) {
      return;
    }

    // Prevent points checkout when insufficient
    if (
      formData.paymentMethod === PaymentMethod.POINTS &&
      !canUsePoints
    ) {
      showToast("Not enough points to cover this order.", "error");
      return;
    }

    // If COD or POINTS, submit order directly without showing QR popup
    if (
      formData.paymentMethod === PaymentMethod.COD ||
      formData.paymentMethod === PaymentMethod.POINTS
    ) {
      await handleConfirmPayment();
    } else {
      // Show QR popup for bank transfer
      setShowQrPopup(true);
    }
  };

  const handleConfirmPayment = async () => {
    setIsSubmitting(true);

    try {
      const result = await submitOrder(formData);

      console.log("Submit order result:", result); // Debug log

      if (result.success) {
        // Close popup and redirect to success page
        setShowQrPopup(false);

        // Wait a bit for popup to close, then navigate
        setTimeout(() => {
          router.push(`/success?orderId=${result.orderId}`);
        }, 100);
      } else {
        showToast(result.error || "An error occurred", "error");
      }
    } catch (error) {
      console.error("Checkout error:", error);
      showToast("An error occurred while placing order", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseQrPopup = () => {
    if (!isSubmitting) {
      setShowQrPopup(false);
    }
  };

  if (cart.items.length === 0) {
    return (
      <div className="bg-[#f5faff] min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl mb-4">Cart is empty</p>
          <Link href="/" className="bg-primary text-white px-6 py-3 rounded-lg">
            Go to homepage
          </Link>
        </div>
      </div>
    );
  }
  return (
    <div className="bg-[#f5faff] min-h-screen">
      <section>
        <Container>
          <div className="pb-32">
            <h1 className="text-2xl font-bold mb-6">Checkout</h1>

            {/* Product List */}
            <div className="mb-6">
              <p className="font-bold text-lg mb-4">Order Summary</p>
              <div className="space-y-4">
                {cart.items.map((item) => (
                  <div key={item.id}>
                    <ProductItemCard cartItem={item} />
                  </div>
                ))}
              </div>
            </div>

            <Divider className="my-6" />

            {/* Checkout Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Customer Info Section */}
              <div>
                <p className="flex items-center gap-2 mb-4">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={24}
                    height={24}
                    viewBox="0 0 24 24"
                  >
                    <path
                      fill="#1570EF"
                      fillRule="evenodd"
                      d="M12 4a4 4 0 1 0 0 8a4 4 0 0 0 0-8m-2 9a4 4 0 0 0-4 4v1a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-1a4 4 0 0 0-4-4z"
                      clipRule="evenodd"
                    ></path>
                  </svg>
                  <span className="text-[18px] font-bold">
                    Customer Information
                  </span>
                </p>

                <div className="space-y-4">
                  <div>
                    <div
                      className={`rounded-lg py-3 px-4 w-full bg-white ${
                        errors.fullName ? "border-red-500" : "border-gray-300"
                      }`}
                      style={{
                        border: `1px solid ${
                          errors.fullName ? "#ef4444" : "#D5D7DA"
                        }`,
                      }}
                    >
                      <input
                        type="text"
                        placeholder="Full Name *"
                        value={formData.customerInfo.fullName}
                        onChange={(e) =>
                          handleInputChange(
                            "customerInfo.fullName",
                            e.target.value
                          )
                        }
                        className="w-full outline-none"
                      />
                    </div>
                    {errors.fullName && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <div
                      className={`rounded-lg py-3 px-4 w-full bg-white ${
                        errors.phone ? "border-red-500" : "border-gray-300"
                      }`}
                      style={{
                        border: `1px solid ${
                          errors.phone ? "#ef4444" : "#D5D7DA"
                        }`,
                      }}
                    >
                      <input
                        type="tel"
                        placeholder="Phone Number *"
                        value={formData.customerInfo.phone}
                        onChange={(e) =>
                          handleInputChange(
                            "customerInfo.phone",
                            e.target.value
                          )
                        }
                        className="w-full outline-none"
                      />
                    </div>
                    {errors.phone && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <div
                      className={`rounded-lg py-3 px-4 w-full bg-white ${
                        errors.email ? "border-red-500" : "border-gray-300"
                      }`}
                      style={{
                        border: `1px solid ${
                          errors.email ? "#ef4444" : "#D5D7DA"
                        }`,
                      }}
                    >
                      <input
                        type="email"
                        placeholder="Email *"
                        value={formData.customerInfo.email}
                        onChange={(e) =>
                          handleInputChange(
                            "customerInfo.email",
                            e.target.value
                          )
                        }
                        className="w-full outline-none"
                      />
                    </div>
                    {errors.email && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div
                    className="rounded-lg py-3 px-4 w-full bg-white"
                    style={{ border: "1px solid #D5D7DA" }}
                  >
                    <input
                      type="text"
                      placeholder="Note"
                      value={formData.customerInfo.note || ""}
                      onChange={(e) =>
                        handleInputChange("customerInfo.note", e.target.value)
                      }
                      className="w-full outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Method Section */}
              <div>
                <p className="flex items-center gap-2 mb-4">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={24}
                    height={24}
                    viewBox="0 0 24 24"
                  >
                    <path
                      fill="#1570EF"
                      d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z"
                    />
                  </svg>
                  <span className="text-[18px] font-bold">
                    {t("payment.method")}
                  </span>
                </p>

                <div className="space-y-3">
                  {/* Bank Transfer Option */}
                  <button
                    type="button"
                    onClick={() => {
                      setFormData((prev) => ({
                        ...prev,
                        paymentMethod: PaymentMethod.BANK_TRANSFER,
                      }));
                      if (errors.paymentMethod) {
                        setErrors((prev) => {
                          const newErrors = { ...prev };
                          delete newErrors.paymentMethod;
                          return newErrors;
                        });
                      }
                    }}
                    className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                      formData.paymentMethod === PaymentMethod.BANK_TRANSFER
                        ? "border-primary bg-blue-50"
                        : "border-gray-300 bg-white hover:border-primary/50"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 ${
                          formData.paymentMethod === PaymentMethod.BANK_TRANSFER
                            ? "border-primary"
                            : "border-gray-300"
                        }`}
                      >
                        {formData.paymentMethod ===
                          PaymentMethod.BANK_TRANSFER && (
                          <div className="w-3 h-3 rounded-full bg-primary"></div>
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">
                          {t("payment.bank_transfer")}
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                          {t("payment.bank_transfer_desc")}
                        </p>
                      </div>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width={24}
                        height={24}
                        viewBox="0 0 24 24"
                        className="text-primary"
                      >
                        <path
                          fill="currentColor"
                          d="M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm0 2v4h12V4H6zm12 6H6v2h12v-2zm0 4H6v2h12v-2z"
                        />
                      </svg>
                    </div>
                  </button>

                  {/* COD Option */}
                  <button
                    type="button"
                    onClick={() => {
                      setFormData((prev) => ({
                        ...prev,
                        paymentMethod: PaymentMethod.COD,
                      }));
                      if (errors.paymentMethod) {
                        setErrors((prev) => {
                          const newErrors = { ...prev };
                          delete newErrors.paymentMethod;
                          return newErrors;
                        });
                      }
                    }}
                    className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                      formData.paymentMethod === PaymentMethod.COD
                        ? "border-primary bg-blue-50"
                        : "border-gray-300 bg-white hover:border-primary/50"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 ${
                          formData.paymentMethod === PaymentMethod.COD
                            ? "border-primary"
                            : "border-gray-300"
                        }`}
                      >
                        {formData.paymentMethod === PaymentMethod.COD && (
                          <div className="w-3 h-3 rounded-full bg-primary"></div>
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">
                          {t("payment.cod")}
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                          {t("payment.cod_desc")}
                        </p>
                      </div>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width={24}
                        height={24}
                        viewBox="0 0 24 24"
                        className="text-primary"
                      >
                        <path
                          fill="currentColor"
                          d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.89-8.9c1.07-.28 1.82-1.04 1.82-2.11 0-1.3-1.18-2.37-2.63-2.37-1.45 0-2.63 1.07-2.63 2.37h1.37c0-.65.59-1.18 1.31-1.18s1.31.53 1.31 1.18c0 .66-.55 1.16-1.28 1.16h-.69v1.37h.69c.82 0 1.48.62 1.48 1.37s-.66 1.37-1.48 1.37-1.48-.62-1.48-1.37h-1.37c0 1.48 1.28 2.68 2.85 2.68s2.85-1.2 2.85-2.68c0-1.15-.73-2.13-1.75-2.52z"
                        />
                      </svg>
                    </div>
                  </button>

                  {/* Points Option */}
                  <button
                    type="button"
                    disabled={!canUsePoints}
                    onClick={() => {
                      if (!canUsePoints) return;
                      setFormData((prev) => ({
                        ...prev,
                        paymentMethod: PaymentMethod.POINTS,
                      }));
                      if (errors.paymentMethod) {
                        setErrors((prev) => {
                          const newErrors = { ...prev };
                          delete newErrors.paymentMethod;
                          return newErrors;
                        });
                      }
                    }}
                    className={`w-full text-left p-4 rounded-lg border-2 transition-all disabled:opacity-60 disabled:cursor-not-allowed ${
                      formData.paymentMethod === PaymentMethod.POINTS
                        ? "border-amber-400 bg-amber-50"
                        : "border-gray-300 bg-white hover:border-amber-200"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 ${
                          formData.paymentMethod === PaymentMethod.POINTS
                            ? "border-amber-500"
                            : "border-gray-300"
                        }`}
                      >
                        {formData.paymentMethod === PaymentMethod.POINTS && (
                          <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                        )}
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold text-gray-900">Use Points</p>
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700 border border-amber-200">
                            {availablePoints.toLocaleString()} pts
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">
                          Redeem your available points for this order.
                        </p>
                        {!canUsePoints ? (
                          <p className="text-xs text-red-600 font-semibold">
                            Need {Math.max(0, cart.totalAmount - availablePoints).toLocaleString()} more pts to cover this order.
                          </p>
                        ) : (
                          <p className="text-xs text-emerald-600 font-semibold">Enough points to pay in full.</p>
                        )}
                      </div>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width={24}
                        height={24}
                        viewBox="0 0 24 24"
                        className="text-amber-600"
                      >
                        <path
                          fill="currentColor"
                          d="M12 2a10 10 0 1 0 10 10A10.011 10.011 0 0 0 12 2m1 14h-2v-2h2Zm0-4h-2V6h2Z"
                        />
                      </svg>
                    </div>
                  </button>
                </div>
                {errors.paymentMethod && (
                  <p className="text-red-500 text-sm mt-2">
                    {errors.paymentMethod}
                  </p>
                )}
              </div>

              {/* Shipping Address Section */}
              <div>
                <p className="flex items-center gap-2 mb-4">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={24}
                    height={24}
                    viewBox="0 0 24 24"
                  >
                    <path
                      fill="#1570EF"
                      d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"
                    />
                  </svg>
                  <span className="text-[18px] font-bold">
                    Shipping Address
                  </span>
                </p>

                <div className="space-y-4">
                  <div>
                    <div
                      className={`rounded-lg py-3 px-4 w-full bg-white`}
                      style={{
                        border: `1px solid ${
                          errors.addressLine ? "#ef4444" : "#D5D7DA"
                        }`,
                      }}
                    >
                      <input
                        type="text"
                        placeholder="Street Address *"
                        value={formData.shippingAddress.addressLine}
                        onChange={(e) =>
                          handleInputChange(
                            "shippingAddress.addressLine",
                            e.target.value
                          )
                        }
                        className="w-full outline-none"
                      />
                    </div>
                    {errors.addressLine && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.addressLine}
                      </p>
                    )}
                  </div>

                  <div>
                    <div
                      className="rounded-lg py-3 px-4 w-full bg-white"
                      style={{
                        border: `1px solid ${
                          errors.ward ? "#ef4444" : "#D5D7DA"
                        }`,
                      }}
                    >
                      <input
                        type="text"
                        placeholder="Ward *"
                        value={formData.shippingAddress.ward}
                        onChange={(e) =>
                          handleInputChange(
                            "shippingAddress.ward",
                            e.target.value
                          )
                        }
                        className="w-full outline-none"
                      />
                    </div>
                    {errors.ward && (
                      <p className="text-red-500 text-sm mt-1">{errors.ward}</p>
                    )}
                  </div>

                  <div>
                    <div
                      className="rounded-lg py-3 px-4 w-full bg-white"
                      style={{
                        border: `1px solid ${
                          errors.district ? "#ef4444" : "#D5D7DA"
                        }`,
                      }}
                    >
                      <input
                        type="text"
                        placeholder="District *"
                        value={formData.shippingAddress.district}
                        onChange={(e) =>
                          handleInputChange(
                            "shippingAddress.district",
                            e.target.value
                          )
                        }
                        className="w-full outline-none"
                      />
                    </div>
                    {errors.district && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.district}
                      </p>
                    )}
                  </div>

                  <div>
                    <div
                      className="rounded-lg py-3 px-4 w-full bg-white"
                      style={{
                        border: `1px solid ${
                          errors.province ? "#ef4444" : "#D5D7DA"
                        }`,
                      }}
                    >
                      <input
                        type="text"
                        placeholder="Province/City *"
                        value={formData.shippingAddress.province}
                        onChange={(e) =>
                          handleInputChange(
                            "shippingAddress.province",
                            e.target.value
                          )
                        }
                        className="w-full outline-none"
                      />
                    </div>
                    {errors.province && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.province}
                      </p>
                    )}
                  </div>

                  <div
                    className="rounded-lg py-3 px-4 w-full bg-white"
                    style={{ border: "1px solid #D5D7DA" }}
                  >
                    <input
                      type="text"
                      placeholder="Postal Code"
                      value={formData.shippingAddress.postalCode || ""}
                      onChange={(e) =>
                        handleInputChange(
                          "shippingAddress.postalCode",
                          e.target.value
                        )
                      }
                      className="w-full outline-none"
                    />
                  </div>
                </div>
              </div>
            </form>
          </div>
        </Container>
      </section>

      {/* Fixed Bottom Section */}
      <section>
        <div className="fixed bg-white bottom-0 left-0 right-0 p-4 rounded-tl-3xl rounded-tr-3xl shadow-lg">
          <Container>
            <div className="space-y-2 mb-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Subtotal:</span>
                <span className="font-semibold">
                  {formatCurrency(cart.subtotal, locale)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Shipping:</span>
                <span className="font-semibold">
                  {formatCurrency(cart.shippingFee, locale)}
                </span>
              </div>
              <Divider className="my-2" />
              <div className="flex items-center justify-between">
                <p className="text-[20px] font-bold">Total:</p>
                <span className="font-bold text-primary text-[20px]">
                  {formatCurrency(cart.totalAmount, locale)}
                </span>
              </div>
            </div>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="w-full text-center text-white font-semibold bg-primary rounded-2xl py-3 hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {isSubmitting
                ? "Processing..."
                : `Place Order (${cart.itemCount} ${
                    cart.itemCount === 1 ? "item" : "items"
                  })`}
            </button>
          </Container>
        </div>
      </section>

      {/* Payment QR Popup */}
      <PaymentQrPopup
        isOpen={showQrPopup}
        onClose={handleCloseQrPopup}
        onConfirmPayment={handleConfirmPayment}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}

"use client";

import { Suspense, useState } from "react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Container } from "~/components/container/container";
import { showToast } from "~/components/toast/toast";
import { useAuth } from "~/contexts/AuthContext";
import { Link, useRouter } from "~/i18n/navigation";
import { cn } from "~/utils/cn";

export default function RegisterPage() {
  return (
    <Suspense fallback={<RegisterFallback />}>
      <RegisterContent />
    </Suspense>
  );
}

function RegisterContent() {
  const t = useTranslations("auth");
  const router = useRouter();
  const { register, login, isLoading } = useAuth();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/checkout";

  const [form, setForm] = useState({
    email: "",
    password: "",
    referralCode: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (
    field: "email" | "password" | "referralCode",
    value: string
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      showToast(t("validation.email_required"), "error");
      return;
    }

    if (!form.password || form.password.length < 6) {
      showToast(t("validation.password_required"), "error");
      return;
    }

    setIsSubmitting(true);

    const registerResult = await register({
      email: form.email.trim(),
      password: form.password,
      referralCode: form.referralCode.trim() || undefined,
    });

    if (!registerResult.success) {
      showToast(registerResult.message ?? t("errors.generic"), "error");
      setIsSubmitting(false);
      return;
    }

    showToast(t("register.success"), "success");

    const loginResult = await login({
      email: form.email.trim(),
      password: form.password,
    });

    if (loginResult.success) {
      router.push(redirectTo);
    } else {
      showToast(loginResult.message ?? t("errors.generic"), "error");
    }

    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-linear-to-b from-[#f5faff] via-white to-[#eef2ff] py-12">
      <Container>
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-800 hover:border-primary hover:text-primary transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width={16}
              height={16}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
            {t("register.back_home")}
          </Link>
        </div>
        <div className="mx-auto max-w-4xl grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-4 text-center lg:text-left">
            <p className="inline-flex rounded-full bg-emerald-50 px-4 py-1 text-emerald-700 text-sm font-semibold">
              {t("register.badge")}
            </p>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight">
              {t("register.title")}
            </h1>
            <p className="text-gray-600 text-lg">{t("register.subtitle")}</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="px-4 py-3 rounded-2xl bg-white shadow-sm border border-gray-100 text-left">
                <p className="text-sm text-gray-500">
                  {t("highlights.referral")}
                </p>
                <p className="text-base font-semibold text-gray-900">
                  {t("register.referral_hint")}
                </p>
              </div>
              <div className="px-4 py-3 rounded-2xl bg-white shadow-sm border border-gray-100 text-left">
                <p className="text-sm text-gray-500">
                  {t("highlights.checkout")}
                </p>
                <p className="text-base font-semibold text-gray-900">
                  {t("highlights.checkout_fast")}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white/90 backdrop-blur-lg rounded-3xl shadow-xl border border-gray-100 p-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-sm text-gray-500">{t("register.welcome")}</p>
                <p className="text-xl font-semibold text-gray-900">
                  {t("register.form_title")}
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-sm font-semibold">
                {t("register.cta_label")}
              </span>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <label className="block space-y-2">
                <span className="text-sm font-semibold text-gray-700">
                  {t("fields.email")}
                </span>
                <input
                  type="email"
                  value={form.email}
                  onChange={(event) =>
                    handleChange("email", event.target.value)
                  }
                  placeholder={t("placeholders.email")}
                  className="w-full rounded-2xl border border-gray-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 shadow-sm"
                  autoComplete="email"
                  disabled={isSubmitting || isLoading}
                />
              </label>

              <label className="block space-y-2">
                <span className="text-sm font-semibold text-gray-700">
                  {t("fields.password")}
                </span>
                <input
                  type="password"
                  value={form.password}
                  onChange={(event) =>
                    handleChange("password", event.target.value)
                  }
                  placeholder={t("placeholders.password")}
                  className="w-full rounded-2xl border border-gray-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 shadow-sm"
                  autoComplete="new-password"
                  disabled={isSubmitting || isLoading}
                />
              </label>

              <label className="block space-y-2">
                <span className="text-sm font-semibold text-gray-700">
                  {t("fields.referral")}
                </span>
                <input
                  type="text"
                  value={form.referralCode}
                  onChange={(event) =>
                    handleChange("referralCode", event.target.value)
                  }
                  placeholder={t("placeholders.referral")}
                  className="w-full rounded-2xl border border-dashed border-emerald-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 shadow-sm"
                  disabled={isSubmitting || isLoading}
                />
                <span className="text-xs text-gray-500">
                  {t("register.referral_optional")}
                </span>
              </label>

              <button
                type="submit"
                disabled={isSubmitting || isLoading}
                className={cn(
                  "w-full py-3 rounded-2xl font-semibold text-white transition-all shadow-lg",
                  "bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 disabled:cursor-not-allowed"
                )}
              >
                {isSubmitting ? t("buttons.processing") : t("register.action")}
              </button>
            </form>

            <p className="text-sm text-gray-600 mt-4 text-center">
              {t("register.has_account")}{" "}
              <Link
                href="/auth/login"
                className="text-primary font-semibold hover:underline"
              >
                {t("register.go_login")}
              </Link>
            </p>
          </div>
        </div>
      </Container>
    </div>
  );
}

function RegisterFallback() {
  return (
    <div className="min-h-screen bg-linear-to-b from-[#f5faff] via-white to-[#eef2ff] py-12">
      <Container>
        <div className="mx-auto max-w-2xl text-center text-gray-600">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-emerald-200 border-t-emerald-500" />
          <p className="text-sm font-semibold">Loading...</p>
        </div>
      </Container>
    </div>
  );
}

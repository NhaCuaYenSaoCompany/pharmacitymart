"use client";

import { Suspense, useState } from "react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Container } from "~/components/container/container";
import { showToast } from "~/components/toast/toast";
import { useAuth } from "~/contexts/AuthContext";
import { Link, useRouter } from "~/i18n/navigation";
import { cn } from "~/utils/cn";

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginFallback />}>
      <LoginContent />
    </Suspense>
  );
}

function LoginContent() {
  const t = useTranslations("auth");
  const router = useRouter();
  const { login, isLoading } = useAuth();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/checkout";

  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (field: "email" | "password", value: string) => {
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
    const result = await login({ email: form.email.trim(), password: form.password });

    if (result.success) {
      showToast(t("login.success"), "success");
      router.push(redirectTo);
    } else {
      showToast(result.message ?? t("login.failed"), "error");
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
            {t("login.back_home")}
          </Link>
        </div>
        <div className="mx-auto max-w-4xl grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-4 text-center lg:text-left">
            <p className="inline-flex rounded-full bg-primary/10 px-4 py-1 text-primary text-sm font-semibold">
              {t("login.badge")}
            </p>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight">
              {t("login.title")}
            </h1>
            <p className="text-gray-600 text-lg">{t("login.subtitle")}</p>
            <div className="flex flex-wrap gap-3 justify-center lg:justify-start">
              <div className="px-4 py-3 rounded-2xl bg-white shadow-sm border border-gray-100 text-left">
                <p className="text-sm text-gray-500">{t("highlights.secure")}</p>
                <p className="text-base font-semibold text-gray-900">{t("highlights.encrypted")}</p>
              </div>
              <div className="px-4 py-3 rounded-2xl bg-white shadow-sm border border-gray-100 text-left">
                <p className="text-sm text-gray-500">{t("highlights.support")}</p>
                <p className="text-base font-semibold text-gray-900">{t("highlights.hours")}</p>
              </div>
            </div>
          </div>

          <div className="bg-white/90 backdrop-blur-lg rounded-3xl shadow-xl border border-gray-100 p-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-sm text-gray-500">{t("login.welcome")}</p>
                <p className="text-xl font-semibold text-gray-900">{t("login.form_title")}</p>
              </div>
              <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-semibold">
                {t("login.cta_label")}
              </span>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <label className="block space-y-2">
                <span className="text-sm font-semibold text-gray-700">{t("fields.email")}</span>
                <input
                  type="email"
                  value={form.email}
                  onChange={(event) => handleChange("email", event.target.value)}
                  placeholder={t("placeholders.email")}
                  className="w-full rounded-2xl border border-gray-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/60 focus:border-primary shadow-sm"
                  autoComplete="email"
                  disabled={isSubmitting || isLoading}
                />
              </label>

              <label className="block space-y-2">
                <span className="text-sm font-semibold text-gray-700">{t("fields.password")}</span>
                <input
                  type="password"
                  value={form.password}
                  onChange={(event) => handleChange("password", event.target.value)}
                  placeholder={t("placeholders.password")}
                  className="w-full rounded-2xl border border-gray-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/60 focus:border-primary shadow-sm"
                  autoComplete="current-password"
                  disabled={isSubmitting || isLoading}
                />
              </label>

              <button
                type="submit"
                disabled={isSubmitting || isLoading}
                className={cn(
                  "w-full py-3 rounded-2xl font-semibold text-white transition-all shadow-lg",
                  "bg-primary hover:bg-primary/90 disabled:opacity-60 disabled:cursor-not-allowed"
                )}
              >
                {isSubmitting ? t("buttons.processing") : t("login.action")}
              </button>
            </form>

            <p className="text-sm text-gray-600 mt-4 text-center">
              {t("login.no_account")}{" "}
              <Link href="/auth/register" className="text-primary font-semibold hover:underline">
                {t("login.go_register")}
              </Link>
            </p>
          </div>
        </div>
      </Container>
    </div>
  );
}

function LoginFallback() {
  return (
    <div className="min-h-screen bg-linear-to-b from-[#f5faff] via-white to-[#eef2ff] py-12">
      <Container>
        <div className="mx-auto max-w-2xl text-center text-gray-600">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
          <p className="text-sm font-semibold">Loading...</p>
        </div>
      </Container>
    </div>
  );
}

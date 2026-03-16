"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Container } from "~/components/container/container";
import { showToast } from "~/components/toast/toast";
import { useAuth } from "~/contexts/AuthContext";
import { useRouter } from "~/i18n/navigation";
import { cn } from "~/utils/cn";
import { Link } from "~/i18n/navigation";

function buildReferralLink(code: string | null | undefined) {
  if (!code) return "";

  if (typeof window === "undefined") {
    return `/?ref=${code}`;
  }

  const origin = window.location.origin;
  return `${origin}/?ref=${code}`;
}

export default function AccountPage() {
  const t = useTranslations("account");
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();

  const [copied, setCopied] = useState(false);

  const referralLink = useMemo(
    () => buildReferralLink(user?.referralCode),
    [user?.referralCode]
  );

  useEffect(() => {
    if (isLoading) return;
    if (user) return;

    showToast(t("login_required"), "error");
    router.replace("/auth/login?redirect=/account");
  }, [isLoading, user, router, t]);

  const handleCopy = async () => {
    if (!referralLink) return;

    try {
      await navigator.clipboard.writeText(referralLink);
      setCopied(true);
      showToast(t("referral.copied"), "success");
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      showToast(t("referral.copy_failed"), "error");
      console.error("Copy referral failed", error);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#f5faff] py-12">
      <Container>
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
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
                {t("back_home")}
              </Link>
              <div className="space-y-1">
                <p className="text-sm text-gray-500">{t("subtitle")}</p>
                <h1 className="text-3xl font-bold text-gray-900">
                  {t("title")}
                </h1>
              </div>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 space-y-3">
              <p className="text-sm font-semibold text-gray-700">
                {t("info.title")}
              </p>
              <div className="space-y-2 text-gray-800">
                <p className="font-semibold text-lg">{user.email}</p>
                <p className="text-sm text-gray-600">
                  {t("info.email")}: {user.email}
                </p>
              </div>
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-gray-700">
                    {t("referral.title")}
                  </p>
                  <p className="text-xs text-gray-500">
                    {t("referral.description")}
                  </p>
                </div>
                {user.referralCode && (
                  <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
                    {t("referral.label")}
                  </span>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <span className="font-semibold">{t("referral.code")}</span>
                  <span className="text-gray-900">
                    {user.referralCode ?? t("referral.none")}
                  </span>
                </div>

                <div className="rounded-2xl border border-gray-200 p-3 bg-gray-50">
                  <p className="text-xs uppercase text-gray-500 font-semibold tracking-wide mb-1">
                    {t("referral.link_label")}
                  </p>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <div className="flex-1 text-sm text-gray-800 break-all">
                      {referralLink || t("referral.unavailable")}
                    </div>
                    <button
                      type="button"
                      disabled={!referralLink}
                      onClick={handleCopy}
                      className={cn(
                        "px-4 py-2 rounded-xl text-white text-sm font-semibold transition-all",
                        "bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
                      )}
                    >
                      {copied ? t("referral.copied_short") : t("referral.copy")}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
            <button
              type="button"
              onClick={() => {
                logout();
                showToast(t("logout_success"), "success");
                router.push("/");
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-red-200 bg-white text-sm font-semibold text-red-600 hover:border-red-400 hover:text-red-700 transition-colors"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width={18}
                height={18}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d="M5 12h9" />
                <path d="M12 5l7 7-7 7" />
              </svg>
              {t("logout")}
            </button>
          </div>
        </div>
      </Container>
    </div>
  );
}

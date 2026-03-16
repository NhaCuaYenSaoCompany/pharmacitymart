"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { Divider } from "~/components/divider/divider";
import { DropdownCTA } from "~/components/dropdown-cta/dropdown-cta";
import { Link } from "~/i18n/navigation";

export function ContactSection() {
  const t = useTranslations();
  return (
    <div>
      <div className="flex flex-col items-center gap-4">
        <picture>
          <Image
            src={"/images/logo-2.png"}
            alt="logo"
            width={300}
            height={52}
          ></Image>
        </picture>
        <p className="uppercase text-primary font-bold text-[18px] text-center">
          {t("contact.tagline")}
        </p>
      </div>

      <Divider className="my-4" />
      <div className="flex items-center justify-between">
        <span className="text-[18px] font-bold text-[#535862]">
          {t("contact.connect_with_us")}
        </span>
        <div className="flex items-center gap-4">
          <Link href={"https://m.me/760834570443979 "} target="_blank">
            <picture>
              <Image
                src={"/images/social-icon-1.svg"}
                alt="social-icon"
                width={32}
                height={32}
              ></Image>
            </picture>
          </Link>
          <picture>
            <Image
              src={"/images/social-icon-2.svg"}
              alt="social-icon"
              width={32}
              height={32}
            ></Image>
          </picture>
        </div>
      </div>

      <div>
        <DropdownCTA
          title={t("contact.contact_us")}
          content={
            <div>
              <p>{t("contact.business_hours")}</p>
              <p>{t("contact.hotline")}</p>
              <p>{t("contact.email")}</p>
            </div>
          }
        ></DropdownCTA>

        <DropdownCTA
          title={t("contact.policies")}
          content={
            <div className="flex flex-col gap-2">
              <Link
                href="/shipping-policy"
                className="text-primary font-medium hover:underline"
              >
                {t("contact.shipping_policy")}
              </Link>
              <Link
                href="/refund-policy"
                className="text-primary font-medium hover:underline"
              >
                {t("contact.refund_policy")}
              </Link>
              <Link
                href="/privacy-policy"
                className="text-primary font-medium hover:underline"
              >
                {t("contact.privacy_policy")}
              </Link>
            </div>
          }
        ></DropdownCTA>
      </div>

      <div>
        <div className="">
          <span className="text-[18px] font-bold text-[#535862]">
            {t("contact.shipping_partners")}
          </span>
          <div className="flex items-center gap-4 mt-4">
            <picture>
              <Image
                src={"/images/ship-icon-1.svg"}
                alt="ship-icon"
                width={45}
                height={45}
              ></Image>
            </picture>
            <picture>
              <Image
                src={"/images/ship-icon-2.svg"}
                alt="ship-icon"
                width={102}
                height={46}
              ></Image>
            </picture>
          </div>
        </div>
      </div>
    </div>
  );
}

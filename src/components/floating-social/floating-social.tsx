"use client";

import { useTranslations } from "next-intl";
import { Link } from "~/i18n/navigation";
import Image from "next/image";

export function FloatingSocialButtons() {
  const t = useTranslations();

  const socialLinks = [
    {
      name: "WhatsApp",
      url: "https://wa.me/60178920613",
      iconPath: "/images/social-icon-2.svg",
      bgColor: "bg-green-500 hover:bg-green-600",
      textColor: "text-white"
    },
    {
      name: "Messenger",
      url: "https://m.me/760834570443979",
      iconPath: "/images/social-icon-1.svg",
      bgColor: "bg-blue-500 hover:bg-blue-600", 
      textColor: "text-white"
    }
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Social Links */}
      <div className="flex flex-col space-y-3">
        {socialLinks.map((social, index) => (
          <Link
            key={social.name}
            href={social.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`
              flex items-center justify-center w-14 h-14 rounded-full shadow-lg
              ${social.bgColor} ${social.textColor}
              transform hover:scale-110 transition-all duration-200
            `}
            title={`Contact via ${social.name}`}
          >
            <Image 
              src={social.iconPath} 
              alt={social.name}
              width={24}
              height={24}
              className="text-white"
            />
          </Link>
        ))}
      </div>
    </div>
  );
}
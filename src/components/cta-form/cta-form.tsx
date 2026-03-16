"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";
import { useState } from "react";

interface FormData {
  name: string;
  whatsappPhone: string;
  countryCode: string;
  notes: string;
}

const countryCodes = [
  { code: "+60", country: "Malaysia", flagCode: "MY" },
  { code: "+62", country: "Indonesia", flagCode: "ID" },
  { code: "+65", country: "Singapore", flagCode: "SG" },
];

interface CountryCodeSelectProps {
  value: string;
  onChange: (value: string) => void;
  countries: typeof countryCodes;
}

function CountryCodeSelect({ value, onChange, countries }: CountryCodeSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const selectedCountry = countries.find(c => c.code === value);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="px-3 py-3 pl-4 pr-8 rounded-l-xl focus:outline-none focus:ring-2 focus:ring-primary/30 bg-white/80 backdrop-blur-sm shadow-lg hover:shadow-xl font-semibold text-gray-700 transition-all duration-200 border-0 cursor-pointer flex items-center gap-2"
      >
        <Image 
          src={`https://flagsapi.com/${selectedCountry?.flagCode}/flat/32.png`}
          alt={selectedCountry?.country || ''}
          width={20}
          height={15}
          className="rounded-sm"
        />
        <span>{selectedCountry?.code}</span>
        <svg className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      
      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
          <div className="absolute top-full left-0 mt-1 w-full bg-white/95 backdrop-blur-md rounded-xl shadow-xl border-0 z-20 overflow-hidden">
            {countries.map((country) => (
              <button
                key={country.code}
                type="button"
                onClick={() => {
                  onChange(country.code);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all duration-200 ${
                  value === country.code
                    ? "bg-linear-to-r from-blue-500 to-indigo-500 text-white shadow-md"
                    : "text-gray-700 hover:text-gray-900"
                }`}
              >
                <Image 
                  src={`https://flagsapi.com/${country.flagCode}/flat/32.png`}
                  alt={country.country}
                  width={20}
                  height={15}
                  className="rounded-sm"
                />
                <span className="font-semibold">{country.code}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function CTAForm() {
  const t = useTranslations();
  const [formData, setFormData] = useState<FormData>({
    name: "",
    whatsappPhone: "",
    countryCode: "+60",
    notes: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">("idle");

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus("idle");

    try {
      const response = await fetch("/api/contact-form", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setSubmitStatus("success");
        setFormData({
          name: "",
          whatsappPhone: "",
          countryCode: "+60",
          notes: "",
        });
      } else {
        setSubmitStatus("error");
      }
    } catch (error) {
      console.error("Form submission error:", error);
      setSubmitStatus("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-primary/10 via-blue-50/80 to-indigo-50/80 p-8 rounded-3xl shadow-2xl backdrop-blur-sm border-0">
      <div className="text-center mb-6">
        <h3 className="text-[24px] font-bold text-primary mb-2">
          {t('cta_form.title')}
        </h3>
        <p className="text-[16px] text-gray-600">
          {t('cta_form.subtitle')}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Name Field */}
        <div>
          <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-2">
            {t('cta_form.name_label')} *
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            required
            className="w-full px-4 py-3 rounded-xl bg-white/80 backdrop-blur-sm shadow-lg hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-primary/30 focus:bg-white transition-all duration-200 border-0"
            placeholder={t('cta_form.name_placeholder')}
          />
        </div>

        {/* WhatsApp Phone Field */}
        <div>
          <label htmlFor="whatsappPhone" className="block text-sm font-semibold text-gray-700 mb-2">
            {t('cta_form.whatsapp_label')} *
          </label>
          <div className="flex">
            <CountryCodeSelect 
              value={formData.countryCode}
              onChange={(value) => setFormData(prev => ({ ...prev, countryCode: value }))}
              countries={countryCodes}
            />
            <input
              type="tel"
              id="whatsappPhone"
              name="whatsappPhone"
              value={formData.whatsappPhone}
              onChange={handleInputChange}
              required
              className="flex-1 px-4 py-3 rounded-r-xl bg-white/80 backdrop-blur-sm shadow-lg hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-primary/30 focus:bg-white transition-all duration-200 border-0 -ml-px"
              placeholder={t('cta_form.phone_placeholder')}
            />
          </div>
        </div>

        {/* Notes Field */}
        <div>
          <label htmlFor="notes" className="block text-sm font-semibold text-gray-700 mb-2">
            {t('cta_form.notes_label')}
          </label>
          <textarea
            id="notes"
            name="notes"
            value={formData.notes}
            onChange={handleInputChange}
            rows={3}
            className="w-full px-4 py-3 rounded-xl bg-white/80 backdrop-blur-sm shadow-lg hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-primary/30 focus:bg-white resize-none transition-all duration-200 border-0"
            placeholder={t('cta_form.notes_placeholder')}
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-gradient-to-r from-primary to-blue-600 text-white font-bold py-4 px-6 rounded-xl shadow-xl hover:shadow-2xl hover:scale-[1.02] focus:outline-none focus:ring-4 focus:ring-primary/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 transition-all duration-300 border-0"
        >
          {isSubmitting ? t('cta_form.submitting') : t('cta_form.submit_button')}
        </button>

        {/* Status Messages */}
        {submitStatus === "success" && (
          <div className="mt-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 rounded-xl text-center shadow-lg backdrop-blur-sm border-0">
            {t('cta_form.success_message')}
          </div>
        )}

        {submitStatus === "error" && (
          <div className="mt-4 p-4 bg-gradient-to-r from-red-50 to-rose-50 text-red-700 rounded-xl text-center shadow-lg backdrop-blur-sm border-0">
            {t('cta_form.error_message')}
          </div>
        )}
      </form>

      <div className="mt-6 text-center">
        <p className="text-xs text-gray-500">
          {t('cta_form.privacy_note')}
        </p>
      </div>
    </div>
  );
}
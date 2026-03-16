import { getTranslations } from "next-intl/server";
import { Container } from "~/components/container/container";
import { Link } from "~/i18n/navigation";
import { DefaultLayout } from "~/layouts/default-layout/default-layout";

interface PolicySection {
  title: string;
  description?: string;
  list?: string[];
}

export default async function ShippingPolicyPage() {
  const t = await getTranslations("policy_pages");

  const shippingRates = [
    t("shipping.sections.shipping_rates.items.standard"),
    t("shipping.sections.shipping_rates.items.express"),
    t("shipping.sections.shipping_rates.items.charges"),
  ];

  const sections: PolicySection[] = [
    {
      title: t("shipping.sections.processing_time.title"),
      description: t("shipping.sections.processing_time.description"),
    },
    {
      title: t("shipping.sections.shipping_rates.title"),
      list: shippingRates,
    },
    {
      title: t("shipping.sections.tracking.title"),
      description: t("shipping.sections.tracking.description"),
    },
    {
      title: t("shipping.sections.customs.title"),
      description: t("shipping.sections.customs.description"),
    },
    {
      title: t("shipping.sections.damages.title"),
      description: t("shipping.sections.damages.description"),
    },
  ];

  return (
    <DefaultLayout>
      <div className="bg-[#f5faff]">
        <section className="py-10">
          <Container>
            <div className="max-w-3xl mx-auto space-y-8">
              <header className="text-center space-y-3">
                <h1 className="text-3xl font-bold text-gray-900">
                  {t("shipping.title")}
                </h1>
              </header>

              <div className="space-y-4">
                {sections.map((section) => (
                  <article
                    key={section.title}
                    className="bg-white rounded-2xl shadow-sm p-6 space-y-3"
                  >
                    <h2 className="text-xl font-bold text-primary">
                      {section.title}
                    </h2>
                    {section.description && (
                      <p className="text-gray-700 leading-relaxed">
                        {section.description}
                      </p>
                    )}
                    {section.list && (
                      <ul className="list-disc pl-5 space-y-2 text-gray-700">
                        {section.list.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    )}
                  </article>
                ))}
              </div>

              <div className="flex justify-center pt-2 pb-6">
                <Link
                  href="/"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-white font-semibold hover:bg-primary/90 transition-colors"
                >
                  {t("back_home")}
                </Link>
              </div>
            </div>
          </Container>
        </section>
      </div>
    </DefaultLayout>
  );
}

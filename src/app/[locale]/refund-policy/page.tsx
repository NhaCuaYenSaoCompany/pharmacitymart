import { getTranslations } from "next-intl/server";
import { Container } from "~/components/container/container";
import { Link } from "~/i18n/navigation";
import { DefaultLayout } from "~/layouts/default-layout/default-layout";

interface PolicySection {
  title: string;
  description: string;
}

export default async function RefundPolicyPage() {
  const t = await getTranslations("policy_pages");
  const supportEmail = t("support_email");

  const sections: PolicySection[] = [
    {
      title: t("refund.sections.returns.title"),
      description: t("refund.sections.returns.description"),
    },
    {
      title: t("refund.sections.refunds.title"),
      description: t("refund.sections.refunds.description"),
    },
    {
      title: t("refund.sections.shipping_costs.title"),
      description: t("refund.sections.shipping_costs.description"),
    },
    {
      title: t("refund.sections.contact.title"),
      description: t("refund.sections.contact.description", { email: supportEmail }),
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
                  {t("refund.title")}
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
                    <p className="text-gray-700 leading-relaxed">
                      {section.description}
                    </p>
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

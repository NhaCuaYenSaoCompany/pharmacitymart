import { getTranslations } from "next-intl/server";
import { Container } from "~/components/container/container";
import { Link } from "~/i18n/navigation";
import { DefaultLayout } from "~/layouts/default-layout/default-layout";

interface PolicySection {
  title: string;
  description?: string;
  list?: string[];
}

export default async function PrivacyPolicyPage() {
  const t = await getTranslations("policy_pages");

  const infoList = [
    t("privacy.sections.information_we_collect.items.name"),
    t("privacy.sections.information_we_collect.items.billing"),
    t("privacy.sections.information_we_collect.items.shipping"),
    t("privacy.sections.information_we_collect.items.payment"),
    t("privacy.sections.information_we_collect.items.email"),
    t("privacy.sections.information_we_collect.items.phone"),
  ];

  const usageList = [
    t("privacy.sections.how_we_use.items.fulfill"),
    t("privacy.sections.how_we_use.items.communicate"),
    t("privacy.sections.how_we_use.items.marketing"),
    t("privacy.sections.how_we_use.items.analyze"),
  ];

  const sections: PolicySection[] = [
    {
      title: t("privacy.sections.information_we_collect.title"),
      description: t("privacy.sections.information_we_collect.description"),
      list: infoList,
    },
    {
      title: t("privacy.sections.how_we_use.title"),
      description: t("privacy.sections.how_we_use.description"),
      list: usageList,
    },
    {
      title: t("privacy.sections.data_security.title"),
      description: t("privacy.sections.data_security.description"),
    },
    {
      title: t("privacy.sections.third_party.title"),
      description: t("privacy.sections.third_party.description"),
    },
    {
      title: t("privacy.sections.cookies.title"),
      description: t("privacy.sections.cookies.description"),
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
                  {t("privacy.title")}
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

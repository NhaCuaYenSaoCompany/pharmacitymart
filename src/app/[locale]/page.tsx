"use client";

import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useEffect, useState } from "react";
import { postApi } from "~/apis/post-api/post-api";
import { productApi } from "~/apis/product-api/product-api";
import { ContactSection } from "~/app/components/contact-section/contact-section";
import { PostSection } from "~/app/components/post-section/post-section";
import { ProductSwiper } from "~/app/components/product-swiper/product-swiper";
import { CardStep } from "~/components/card-step/card-step";
import { Container } from "~/components/container/container";
import { CTAForm } from "~/components/cta-form/cta-form";
import { FAQ } from "~/components/faq/faq";
import { showToast } from "~/components/toast/toast";
import { DefaultLayout } from "~/layouts/default-layout/default-layout";
import { Post } from "~/types/Post";
import { Product } from "~/types/Product";

export default function Home() {
  const t = useTranslations();
  const locale = useLocale();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoadingPosts, setIsLoadingPosts] = useState(true);

  // Fetch products from API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setIsLoadingProducts(true);
        const response = await productApi.getAllProducts(locale);

        if (response && response.data) {
          setProducts(response.data);
        } else {
          console.warn("No products data received from API");
          setProducts([]);
        }
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (error: any) {
        console.error("Failed to fetch products:", error);
        showToast(t("common.failed_load_products"), "error");
        setProducts([]);
      } finally {
        setIsLoadingProducts(false);
      }
    };

    // Initial fetch
    fetchProducts();
  }, [locale]);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setIsLoadingPosts(true);
        const response = await postApi.getAll({
          page: 1,
          limit: 3,
          status: "published",
        });

        if (response?.data?.result) {
          setPosts(response.data.result);
        } else {
          setPosts([]);
        }
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (error: any) {
        console.error("Failed to fetch posts:", error);
        showToast(t("posts_section.load_error"), "error");
        setPosts([]);
      } finally {
        setIsLoadingPosts(false);
      }
    };

    fetchPosts();
  }, [t]);
  return (
    <DefaultLayout>
      {/* Section 1 */}
      <section>
        <Container>
          <div>
            <p className="text-[32px] uppercase font-bold text-primary text-center">
              {t("hero.title")}
            </p>
            <p className="text-[18px] font-medium text-center mt-4">
              {t("hero.subtitle")}
            </p>

            <div className="mt-8">
              <picture>
                <Image
                  src={"/images/product-2-2x.png"}
                  alt="product-1"
                  width={398}
                  height={251}
                  className="w-full"
                ></Image>
              </picture>
            </div>

            <div className="mt-[60px] ml-4 flex flex-col gap-6">
              {/* Item */}
              <div className="flex items-center gap-4">
                <Image
                  src={"/images/box-item.svg"}
                  alt="item-1"
                  width={40}
                  height={40}
                />
                <p className="text-[18px] font-semibold text-primary">
                  {t("hero.benefits.reduces_cravings")}
                </p>
              </div>

              {/* Item */}
              <div className="flex items-center gap-4">
                <Image
                  src={"/images/box-item.svg"}
                  alt="item-1"
                  width={40}
                  height={40}
                />
                <p className="text-[18px] font-semibold text-primary">
                  {t("hero.benefits.boosts_metabolism")}
                </p>
              </div>

              {/* Item */}
              <div className="flex items-center gap-4">
                <Image
                  src={"/images/box-item.svg"}
                  alt="item-1"
                  width={40}
                  height={40}
                />
                <p className="text-[18px] font-semibold text-primary">
                  {t("hero.benefits.maintains_energy")}
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="mt-8">
        <Container>
          {isLoadingProducts ? (
            <div className="text-center py-8">
              <p className="text-gray-500">{t("common.loading_products")}</p>
            </div>
          ) : (
            <ProductSwiper products={products} />
          )}
        </Container>
      </section>

      <PostSection posts={posts} isLoading={isLoadingPosts} locale={locale} />

      <section className="mt-8">
        <Container>
          <div>
            <p className="text-[24px] font-bold text-primary text-center uppercase">
              {t("benefits_section.title")}
            </p>
            <p className="text-[16px] mt-4 text-center">
              {t("benefits_section.description")}
            </p>
          </div>

          <div className="mt-4">
            <picture>
              <Image
                src={"/images/product-1-2x.png"}
                alt="bg"
                width={398}
                height={250}
                className="w-full"
              ></Image>
            </picture>
          </div>

          <div className="mt-4">
            <div className="list-disc! flex flex-col gap-2">
              <div>
                <span className="font-bold">
                  {t("benefits_section.list.appetite_control.title")}{" "}
                </span>
                <span>
                  {t("benefits_section.list.appetite_control.description")}
                </span>
              </div>

              <div>
                <span className="font-bold">
                  {t("benefits_section.list.digestion.title")}{" "}
                </span>
                <span>{t("benefits_section.list.digestion.description")}</span>
              </div>

              <div>
                <span className="font-bold">
                  {t("benefits_section.list.metabolism.title")}{" "}
                </span>
                <span>{t("benefits_section.list.metabolism.description")}</span>
              </div>

              <div>
                <span className="font-bold">
                  {t("benefits_section.list.clinical_results.title")}{" "}
                </span>
                <span>
                  {t("benefits_section.list.clinical_results.description")}
                </span>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="mt-4">
        <Container>
          <p className="uppercase text-primary font-bold text-[24px] text-center">
            {t("ingredients.title")}
          </p>

          <div className="mt-4">
            <p>
              <span className="font-bold">
                {t("ingredients.active_ingredient.label")}{" "}
              </span>
              <span>{t("ingredients.active_ingredient.value")}</span>
            </p>
          </div>

          <div>
            <p>
              <span className="font-bold">
                {t("ingredients.origin.label")}{" "}
              </span>
              <span>{t("ingredients.origin.value")}</span>
            </p>
          </div>

          <div>
            <p>
              <span className="font-bold">
                {t("ingredients.important_note.label")}{" "}
              </span>
              <span>{t("ingredients.important_note.value")}</span>
            </p>
          </div>
        </Container>
      </section>

      <section className="mt-4">
        <Container>
          <p className="uppercase text-primary font-bold text-[24px] text-center">
            {t("dosage.title")}
          </p>
          <p className="text-[16px] mt-4 text-center">
            {t("dosage.description")}
          </p>
          <div className="mt-4">
            <picture>
              <Image
                src={"/images/product-3-2x.png"}
                alt="product"
                width={398}
                height={180}
                className="w-full"
              ></Image>
            </picture>
          </div>

          <div>
            <p className="font-bold text-primary">
              {t("dosage.doses.starter.title")}
            </p>
            <div className="ml-4">
              <p>{t("dosage.doses.starter.target")}</p>
              <p>{t("dosage.doses.starter.effect")}</p>
            </div>

            <p className="font-bold text-primary">
              {t("dosage.doses.treatment.title")}
            </p>
            <div className="ml-4">
              <p>{t("dosage.doses.treatment.target")}</p>
              <p>{t("dosage.doses.treatment.effect")}</p>
            </div>

            <p className="font-bold text-primary">
              {t("dosage.doses.enhanced.title")}
            </p>
            <div className="ml-4">
              <p>{t("dosage.doses.enhanced.target")}</p>
              <p>{t("dosage.doses.enhanced.effect")}</p>
            </div>

            <p className="font-bold text-primary">
              {t("dosage.doses.maximum.title")}
            </p>
            <div className="ml-4">
              <p>{t("dosage.doses.maximum.target")}</p>
            </div>
          </div>
        </Container>
      </section>

      <section className="mt-4">
        <Container>
          <p className="uppercase text-primary font-bold text-[24px] text-center">
            {t("warnings.title")}
          </p>
          <p className="text-[16px] mt-4 text-center">
            {t("warnings.description")}
          </p>

          <div className="mt-4">
            <div className="pl-2">
              <p className="font-bold">
                {t("warnings.common_side_effects.title")}
              </p>

              <div className="mt-2 ml-4">
                <p>
                  <span className="font-semibold">
                    {t("warnings.common_side_effects.digestive.label")}{" "}
                  </span>{" "}
                  {t("warnings.common_side_effects.digestive.description")}
                </p>

                <p className="mt-2">
                  <span className="font-semibold">
                    {t("warnings.common_side_effects.advice.label")}{" "}
                  </span>
                  {t("warnings.common_side_effects.advice.description")}
                </p>
              </div>
            </div>

            <div className="pl-2 mt-4">
              <p className="font-bold">
                {t("warnings.contraindications.title")}
              </p>
              <div className="ml-4 mt-2">
                <p>- {t("warnings.contraindications.pregnant")}</p>
                <p className="mt-2">
                  - {t("warnings.contraindications.children")}
                </p>
                <p className="mt-2">
                  - {t("warnings.contraindications.thyroid")}
                </p>
                <p className="mt-2">
                  - {t("warnings.contraindications.endocrine")}
                </p>
                <p className="mt-2">
                  - {t("warnings.contraindications.pancreatitis")}
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="mt-8">
        <Container>
          <div className="flex flex-col gap-8 items-center justify-center">
            <div>
              <CardStep
                iconSrc="/images/icon-1.svg"
                title={t("trust_badges.authentic")}
              ></CardStep>
            </div>
            <div>
              <CardStep
                iconSrc="/images/icon-2.svg"
                title={t("trust_badges.non_animal")}
              ></CardStep>
            </div>
            <div>
              <CardStep
                iconSrc="/images/icon-3.svg"
                title={t("trust_badges.cold_chain")}
              ></CardStep>
            </div>
          </div>
        </Container>
      </section>

      <section className="mt-8">
        <Container>
          <CTAForm />
        </Container>
      </section>

      <section className="mt-8">
        <Container>
          <FAQ />
        </Container>
      </section>

      <section className="mt-4">
        <Container>
          <ContactSection />
        </Container>
      </section>
    </DefaultLayout>
  );
}

"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState, useMemo } from "react";
import { categoryApi } from "~/apis/category-api/category-api";
import { productApi } from "~/apis/product-api/product-api";
import { CardProduct } from "~/components/card-product/card-product";
import { Container } from "~/components/container/container";
import { showToast } from "~/components/toast/toast";
import { DefaultLayout } from "~/layouts/default-layout/default-layout";
import { Category } from "~/types/Category";
import { Product } from "~/types/Product";
import { cn } from "~/utils/cn";

export default function ProductsPage() {
  const t = useTranslations();
  const locale = useLocale();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(
    null,
  );
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setIsLoading(true);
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
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, [locale, t]);

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setIsLoadingCategories(true);
        const response = await categoryApi.getAllCategories(locale);

        if (response && response.data) {
          setCategories(response.data.sort((a, b) => a.order - b.order));
        } else {
          console.warn("No categories data received from API");
          setCategories([]);
        }
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (error: any) {
        console.error("Failed to fetch categories:", error);
        setCategories([]);
      } finally {
        setIsLoadingCategories(false);
      }
    };

    fetchCategories();
  }, [locale]);

  // Filter products
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        selectedCategoryId === null ||
        product.categoryId === selectedCategoryId;
      const matchesSearch =
        searchQuery === "" ||
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.shortDescription
          .toLowerCase()
          .includes(searchQuery.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategoryId, searchQuery]);

  return (
    <DefaultLayout>
      <Container className="py-8 md:py-16">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
            {t("navigation.products")}
          </h1>
          <p className="text-gray-600">{t("products_page.description")}</p>
        </div>

        {/* Search and Filter Section */}
        <div className="mb-8">
          {/* Search Bar */}
          <div className="mb-6">
            <div className="relative">
              <input
                type="text"
                placeholder={t("products_page.search_placeholder")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              />
              <svg
                className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
          </div>

          {/* Categories Filter */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {t("products_page.categories")}
            </h3>
            {isLoadingCategories ? (
              <div className="flex gap-2">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="h-10 w-24 bg-gray-200 rounded-full animate-pulse"
                  ></div>
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedCategoryId(null)}
                  className={cn(
                    "px-5 py-2 rounded-full font-medium transition-all",
                    selectedCategoryId === null
                      ? "bg-blue-600 text-white shadow-md"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200",
                  )}
                >
                  {t("products_page.all_categories")}
                </button>
                {categories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategoryId(category.id)}
                    className={cn(
                      "px-5 py-2 rounded-full font-medium transition-all",
                      selectedCategoryId === category.id
                        ? "bg-blue-600 text-white shadow-md"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200",
                    )}
                  >
                    {category.title}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Products Grid */}
        {isLoading ? (
          <div className="flex justify-center items-center min-h-[400px]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">{t("common.loading_products")}</p>
            </div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="flex justify-center items-center min-h-[400px]">
            <div className="text-center">
              <p className="text-gray-600 text-lg">
                {searchQuery || selectedCategoryId !== null
                  ? t("products_page.no_results")
                  : t("products_page.empty")}
              </p>
              {(searchQuery || selectedCategoryId !== null) && (
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategoryId(null);
                  }}
                  className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  {t("products_page.clear_filters")}
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="mb-4 text-gray-600">
              {t("products_page.showing_results", {
                count: filteredProducts.length,
              })}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <CardProduct key={product.id} product={product} />
              ))}
            </div>
          </>
        )}
      </Container>
    </DefaultLayout>
  );
}

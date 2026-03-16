"use client";

import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { postApi } from "~/apis/post-api/post-api";
import { Container } from "~/components/container/container";
import { Divider } from "~/components/divider/divider";
import { showToast } from "~/components/toast/toast";
import { Link } from "~/i18n/navigation";
import { Post } from "~/types/Post";

function formatDate(
  value: Date | string | null | undefined,
  locale: string,
): string | null {
  if (!value) return null;

  try {
    return new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(
      typeof value === "string" ? new Date(value) : value,
    );
  } catch (error) {
    console.warn("Failed to format date", error);
    return null;
  }
}

export default function PostDetailPage() {
  const t = useTranslations("posts_detail");
  const locale = useLocale();
  const params = useParams();
  const slug = params.slug as string | undefined;

  const [post, setPost] = useState<Post | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPost = async () => {
      if (!slug) {
        setError(t("not_found"));
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        const response = await postApi.getBySlug(slug);
        if (response?.data) {
          setPost(response.data);
        } else {
          setError(t("not_found"));
        }
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (err: any) {
        console.error("Failed to fetch post:", err);
        const message =
          err?.response?.status === 404
            ? t("not_found")
            : err?.response?.data?.message || t("error");
        setError(message);
        showToast(message, "error");
      } finally {
        setIsLoading(false);
      }
    };

    fetchPost();
  }, [slug, t]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl text-gray-500">{t("loading")}</p>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-red-500 mb-4">{error ?? t("not_found")}</p>
          <Link
            href="/"
            className="bg-primary text-white px-6 py-3 rounded-lg hover:bg-primary/90 transition-all"
          >
            {t("back_home")}
          </Link>
        </div>
      </div>
    );
  }

  const publishedAt = formatDate(post.publishedAt ?? post.createdAt, locale);
  const updatedAt = formatDate(post.updatedAt, locale);

  return (
    <section className="py-6">
      <Container>
        <div className="mb-4">
          <Link href="/" className="text-primary font-semibold hover:underline">
            <span className="mr-1">&lt;</span>
            {t("back_home")}
          </Link>
        </div>

        <article className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          {post.thumbnail ? (
            <Image
              src={post.thumbnail}
              alt={post.title}
              width={1200}
              height={500}
              className="h-[260px] w-full object-cover"
              loading="lazy"
            />
          ) : null}

          <div className="p-5 md:p-8">
            <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
              {publishedAt ? (
                <span>{t("published_at", { date: publishedAt })}</span>
              ) : null}
              {updatedAt ? (
                <span>- {t("updated_at", { date: updatedAt })}</span>
              ) : null}
              <span>- {t("view_count", { count: post.viewCount ?? 0 })}</span>
            </div>

            <h1 className="mt-3 text-[26px] font-bold leading-tight text-primary">
              {post.title}
            </h1>

            {post.excerpt ? (
              <p className="mt-3 text-base text-gray-700">{post.excerpt}</p>
            ) : null}

            <Divider className="my-6" />

            {post.content ? (
              <div className="prose lg:prose-xl">
                <div dangerouslySetInnerHTML={{ __html: post.content }} />
              </div>
            ) : (
              <p className="text-gray-600">{t("no_content")}</p>
            )}
          </div>
        </article>
      </Container>
    </section>
  );
}

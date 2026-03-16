import { useTranslations } from "next-intl";
import Image from "next/image";
import { Container } from "~/components/container/container";
import { Link } from "~/i18n/navigation";
import { Post } from "~/types/Post";

interface PostSectionProps {
  posts: Post[];
  isLoading: boolean;
  locale: string;
}

function formatDate(
  value: Date | string | null | undefined,
  locale: string,
  fallback: string
) {
  if (!value) {
    return fallback;
  }

  try {
    return new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(
      typeof value === "string" ? new Date(value) : value
    );
  } catch (error) {
    console.warn("Failed to format date", error);
    return fallback;
  }
}

export function PostSection({ posts, isLoading, locale }: PostSectionProps) {
  const t = useTranslations("posts_section");

  return (
    <section className="mt-8">
      <Container>
        <div className="text-center">
          <p className="text-[24px] font-bold text-primary uppercase">
            {t("title")}
          </p>
          <p className="text-[16px] mt-2 text-gray-600">{t("subtitle")}</p>
        </div>

        {isLoading ? (
          <div className="grid gap-4 mt-6 md:grid-cols-2">
            {[0, 1, 2].map((placeholder) => (
              <div
                key={placeholder}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
              >
                <div className="aspect-video w-full animate-pulse bg-gray-200" />
                <div className="space-y-3 p-4">
                  <div className="h-4 w-28 animate-pulse rounded bg-gray-200" />
                  <div className="h-5 w-3/4 animate-pulse rounded bg-gray-200" />
                  <div className="h-4 w-full animate-pulse rounded bg-gray-200" />
                </div>
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <p className="mt-6 text-center text-gray-500">{t("empty")}</p>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {posts.map((post) => {
              const displayDate = formatDate(
                post.publishedAt ?? post.createdAt,
                locale,
                t("date_fallback")
              );

              return (
                <Link key={post.id} href={`/post/${post.slug}`} className="block h-full">
                  <article className="h-full overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-transform hover:-translate-y-1">
                    {post.thumbnail ? (
                      <div className="relative aspect-video w-full">
                        <Image
                          src={post.thumbnail}
                          alt={post.title}
                          fill
                          sizes="(min-width: 768px) 50vw, 100vw"
                          className="rounded-t-2xl object-cover"
                          loading="lazy"
                        />
                      </div>
                    ) : (
                      <div className="aspect-video w-full bg-gray-100" />
                    )}
                    <div className="flex flex-col gap-2 p-4">
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>{displayDate}</span>
                        <span>
                          {t("view_count", { count: post.viewCount ?? 0 })}
                        </span>
                      </div>
                      <h3 className="text-[18px] font-semibold leading-6 text-primary">
                        {post.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-gray-700">
                        {post.excerpt ?? t("no_excerpt")}
                      </p>
                      <span className="text-sm font-semibold text-primary">
                        {t("read_more")}
                      </span>
                    </div>
                  </article>
                </Link>
              );
            })}
          </div>
        )}
      </Container>
    </section>
  );
}

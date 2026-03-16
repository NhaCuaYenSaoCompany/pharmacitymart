import type { BaseEntity } from "~/types/BaseEntity";

export type PostStatus = "draft" | "published" | "archived";

export interface PostAuthor {
  id: number;
  fullName: string;
  email: string;
}

export interface Post extends BaseEntity {
  title: string;
  slug: string;
  content: string;
  excerpt: string | null;
  thumbnail: string | null;
  status: PostStatus;
  authorId: number | null;
  publishedAt: Date | null;
  viewCount: number;
  isRemoved: boolean;
  removedDate: Date | null;
  modifiedBy: string | null;
  author?: PostAuthor;
}

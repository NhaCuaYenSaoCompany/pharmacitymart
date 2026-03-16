import { axiosClient } from "~/config/axios-client";
import { PaginationApi } from "~/types/PaginationApi";
import { Post, PostStatus } from "~/types/Post";
import { ResponseApi } from "~/types/ResponseApi";

const END_POINT = "/post";

export interface GetPostsQuery {
  page?: number;
  limit?: number;
  status?: PostStatus;
  search?: string;
  authorId?: number;
}

export const postApi = {
  getAll: async (query?: GetPostsQuery) => {
    const result = await axiosClient.get<ResponseApi<PaginationApi<Post[]>>>(
      `${END_POINT}/get-all`,
      {
        params: query,
      }
    );

    return result;
  },

  getDetail: async (id: number) => {
    const result = await axiosClient.get<ResponseApi<Post>>(
      `${END_POINT}/get-detail/${id}`
    );

    return result;
  },

  getBySlug: async (slug: string) => {
    const result = await axiosClient.get<ResponseApi<Post>>(
      `${END_POINT}/get-by-slug/${slug}`
    );

    return result;
  },
};

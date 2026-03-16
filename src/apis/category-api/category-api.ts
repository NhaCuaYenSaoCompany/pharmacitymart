import { axiosClient } from "~/config/axios-client";
import { Category } from "~/types/Category";
import { ResponseApi } from "~/types/ResponseApi";

const END_POINT = "/category";

export const categoryApi = {
  getAllCategories: async (languageCode: string) => {
    const result = await axiosClient.get<ResponseApi<Category[]>>(
      `${END_POINT}/get-by-language/${languageCode}`,
    );

    return result;
  },
};

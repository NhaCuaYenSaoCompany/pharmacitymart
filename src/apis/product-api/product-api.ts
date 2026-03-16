import { axiosClient } from "~/config/axios-client";
import { Product } from "~/types/Product";
import { ResponseApi } from "~/types/ResponseApi";

const END_POINT = "/product";

export const productApi = {
  getAllProducts: async (languageCode: string) => {
    const result = await axiosClient.get<ResponseApi<Product[]>>(
      `${END_POINT}/get-by-language/${languageCode}`
    );

    return result;
  },
  getBySlug: async (slug: string, languageCode: string) => {
    const result = await axiosClient.get<ResponseApi<Product>>(
      `${END_POINT}/get-by-slug/${slug}`,
      {
        params: { languageCode }
      }
    );

    return result;
  },
  getByRegion: async (regionId: number) => {
    const result = await axiosClient.get<ResponseApi<Product[]>>(
      `${END_POINT}/get-by-region/${regionId}`
    );

    return result;
  },
};

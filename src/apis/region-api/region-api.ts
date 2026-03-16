import { axiosClient } from "~/config/axios-client";
import { Region } from "~/types/Region";
import { ResponseApi } from "~/types/ResponseApi";

const END_POINT = "/region";

export const regionApi = {
  getAll: async () => {
    const result = await axiosClient.get<ResponseApi<Region[]>>(
      `${END_POINT}/get-all`
    );

    return result;
  },
};

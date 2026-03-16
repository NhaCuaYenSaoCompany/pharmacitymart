import { CreateOrderDto } from "~/apis/order-api/dto/create-order";
import { axiosClient } from "~/config/axios-client";
import { ResponseApi } from "~/types/ResponseApi";

const END_POINT = "/order";

export const orderApi = {
  createOrder: async (reqData: CreateOrderDto, accessToken: string) => {
    const result = await axiosClient.post<ResponseApi<void>>(
      `${END_POINT}/create`,
      reqData,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    return result;
  },
};

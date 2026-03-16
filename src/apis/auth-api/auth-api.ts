import { ReqLogin } from "~/apis/auth-api/dto/req-login";
import { ReqRegister } from "~/apis/auth-api/dto/req-register";
import { ResLogin } from "~/apis/auth-api/dto/res-login";
import { axiosClient } from "~/config/axios-client";
import { ResponseApi } from "~/types/ResponseApi";

const END_POINT = "/auth";

export const authApi = {
  register: async (reqData: ReqRegister) => {
    const result = await axiosClient.post<ResponseApi<void>>(
      `${END_POINT}/customer-register`,
      reqData
    );

    return result;
  },

  login: async (reqData: ReqLogin) => {
    const result = await axiosClient.post<ResponseApi<ResLogin>>(
      `${END_POINT}/customer-login`,
      reqData
    );

    return result;
  },
};

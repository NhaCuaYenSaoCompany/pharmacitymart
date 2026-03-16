/* eslint-disable @typescript-eslint/no-explicit-any */
import axios, { type AxiosRequestConfig, type AxiosResponse } from "axios";
import { ENV } from "~/constants/env";
import { AUTH_STORAGE_KEY } from "~/constants/storage";

const request = axios.create({
  baseURL: ENV.API_URL,
  withCredentials: true,
});

export const axiosClient = {
  async get<T = any>(path: string, options?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await request.get(path, options);
    return response.data;
  },

  async post<T = any>(
    path: string,
    data?: any,
    options?: AxiosRequestConfig
  ): Promise<T> {
    const response: AxiosResponse<T> = await request.post(path, data, options);
    return response.data;
  },

  async put<T = any>(
    path: string,
    data?: any,
    options?: AxiosRequestConfig
  ): Promise<T> {
    const response: AxiosResponse<T> = await request.put(path, data, options);
    return response.data;
  },

  async patch<T = any>(
    path: string,
    data?: any,
    options?: AxiosRequestConfig
  ): Promise<T> {
    const response: AxiosResponse<T> = await request.patch(path, data, options);
    return response.data;
  },

  async delete<T = any>(
    path: string,
    options?: AxiosRequestConfig
  ): Promise<T> {
    const response: AxiosResponse<T> = await request.delete(path, options);
    return response.data;
  },

  async upload<T = any>(
    path: string,
    data: FormData,
    options?: AxiosRequestConfig
  ): Promise<T> {
    const response: AxiosResponse<T> = await request.post(path, data, {
      ...options,
      headers: {
        "Content-Type": "multipart/form-data",
        ...options?.headers,
      },
    });
    return response.data;
  },
};

request.interceptors.request.use(
  async (config) => {
    if (typeof window !== "undefined") {
      const storedAuth = localStorage.getItem(AUTH_STORAGE_KEY);

      if (storedAuth) {
        try {
          const parsed = JSON.parse(storedAuth);
          const accessToken: string | undefined = parsed?.token?.accessToken;

          if (accessToken) {
            config.headers.set(
              "Authorization",
              config.headers?.Authorization ?? `Bearer ${accessToken}`
            );
          }
        } catch (error) {
          console.error("Failed to parse auth token", error);
        }
      }
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

import { Customer } from "~/types/Customer";

export interface ResLogin {
  token: {
    accessToken: string;
    refreshToken: string;
  };
  info: Customer;
}

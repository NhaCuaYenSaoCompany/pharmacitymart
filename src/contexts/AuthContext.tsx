/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { authApi } from "~/apis/auth-api/auth-api";
import type { ReqLogin } from "~/apis/auth-api/dto/req-login";
import type { ReqRegister } from "~/apis/auth-api/dto/req-register";
import type { ResLogin } from "~/apis/auth-api/dto/res-login";
import { AUTH_STORAGE_KEY } from "~/constants/storage";
import type { Customer } from "~/types/Customer";

type TokenPair = ResLogin["token"];

type AuthStoredValue = {
  user: Customer;
  token: TokenPair;
};

type AuthContextValue = {
  user: Customer | null;
  token: TokenPair | null;
  isLoading: boolean;
  login: (payload: ReqLogin) => Promise<{ success: boolean; message?: string }>;
  register: (payload: ReqRegister) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function parseErrorMessage(error: unknown, fallback: string) {
  if (typeof error === "string") return error;

  const maybeAny = error as any;
  const responseMessage = maybeAny?.response?.data?.message;

  if (typeof responseMessage === "string") {
    return responseMessage;
  }

  if (maybeAny?.message && typeof maybeAny.message === "string") {
    return maybeAny.message;
  }

  return fallback;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Customer | null>(null);
  const [token, setToken] = useState<TokenPair | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const stored = localStorage.getItem(AUTH_STORAGE_KEY);

    if (stored) {
      try {
        const parsed: Partial<AuthStoredValue> = JSON.parse(stored);

        if (parsed?.user && parsed?.token) {
          setUser(parsed.user);
          setToken(parsed.token);
        }
      } catch (error) {
        console.error("Failed to hydrate auth state", error);
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    }

    setIsLoading(false);
  }, []);

  const persistAuth = useCallback((loginData: ResLogin | null) => {
    if (!loginData) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      setUser(null);
      setToken(null);
      return;
    }

    const value: AuthStoredValue = {
      user: loginData.info,
      token: loginData.token,
    };

    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(value));
    setUser(loginData.info);
    setToken(loginData.token);
  }, []);

  const login = useCallback(async (payload: ReqLogin) => {
    try {
      const response = await authApi.login(payload);
      const loginData = response?.data;

      if (loginData) {
        persistAuth(loginData);
        return { success: true, message: response.message };
      }

      return { success: false, message: response?.message ?? "Unable to login." };
    } catch (error) {
      return {
        success: false,
        message: parseErrorMessage(error, "Unable to login."),
      };
    }
  }, [persistAuth]);

  const register = useCallback(async (payload: ReqRegister) => {
    try {
      const response = await authApi.register(payload);

      return {
        success:
          typeof response?.statusCode === "number" &&
          response.statusCode >= 200 &&
          response.statusCode < 300,
        message: response?.message ?? "Registered successfully.",
      };
    } catch (error) {
      return {
        success: false,
        message: parseErrorMessage(error, "Unable to register."),
      };
    }
  }, []);

  const logout = useCallback(() => {
    persistAuth(null);
  }, [persistAuth]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isLoading,
      login,
      register,
      logout,
    }),
    [user, token, isLoading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}

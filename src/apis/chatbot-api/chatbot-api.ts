import { axiosClient } from "~/config/axios-client";

const END_POINT = "/chatbot-gemini";

export interface CreateSessionResponse {
  id: number;
  title: string;
  createdAt: string;
}

export interface ChatResponse {
  response: string;
}

export const chatbotApi = {
  createSession: async (title: string) => {
    return await axiosClient.post<CreateSessionResponse>(`${END_POINT}/session`, { title });
  },

  chatWithSession: async (sessionId: number, message: string) => {
    return await axiosClient.post<ChatResponse>(`${END_POINT}/chat-session`, {
      sessionId,
      message,
    });
  },

  rateSession: async (sessionId: number, score: number) => {
    return await axiosClient.put<void>(`${END_POINT}/rate`, {
      sessionId,
      score,
    });
  },
};

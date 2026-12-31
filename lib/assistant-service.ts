import { apiFetch } from "@/lib/api-fetch";

export type AssistantStatus = {
  configured: boolean;
  provider: string;
  model: string;
  message: string;
};

export type RecommendedDoctor = {
  id: string;
  fullName: string;
  specialization: string;
  department: string;
  consultationFee: number;
  city: string;
  profileImage: string;
};

export type AssistantChatMessage = {
  role: "user" | "model";
  text: string;
  createdAt?: string;
  recommendedDepartments?: string[];
  recommendedDoctors?: RecommendedDoctor[];
};

export type AssistantChatResponse = {
  sessionId: string;
  reply: string;
  model: string;
  recommendedDepartments: string[];
  recommendedDoctors?: RecommendedDoctor[];
  disclaimer: string;
};

export type AssistantConversationSummary = {
  id: string;
  sessionId: string;
  title: string;
  messageCount: number;
  recommendedDepartments: string[];
  updatedAt: string | null;
  createdAt: string | null;
};

export type AssistantConversationDetail = {
  id: string;
  sessionId: string;
  title: string;
  recommendedDepartments: string[];
  messages: AssistantChatMessage[];
  createdAt: string | null;
  updatedAt: string | null;
};

type Envelope<T> = {
  success?: boolean;
  message?: string;
  data: T;
};

export const assistantService = {
  async getStatus(): Promise<AssistantStatus> {
    const res = await apiFetch<Envelope<AssistantStatus>>("/assistant/status", {
      auth: false,
      cache: "no-store",
    });
    return res.data;
  },

  async chat(input: {
    message: string;
    sessionId?: string;
  }): Promise<AssistantChatResponse> {
    const res = await apiFetch<Envelope<AssistantChatResponse>>("/assistant/chat", {
      method: "POST",
      auth: "optional",
      body: JSON.stringify(input),
    });
    return res.data;
  },

  async listConversations(): Promise<AssistantConversationSummary[]> {
    const res = await apiFetch<Envelope<AssistantConversationSummary[]>>(
      "/assistant/conversations",
      { auth: true },
    );
    return Array.isArray(res.data) ? res.data : [];
  },

  async getConversation(sessionId: string): Promise<AssistantConversationDetail> {
    const res = await apiFetch<Envelope<AssistantConversationDetail>>(
      `/assistant/conversations/${encodeURIComponent(sessionId)}`,
      { auth: true },
    );
    return res.data;
  },

  async deleteConversation(sessionId: string): Promise<void> {
    await apiFetch<Envelope<{ deleted: boolean }>>(
      `/assistant/conversations/${encodeURIComponent(sessionId)}`,
      { method: "DELETE", auth: true },
    );
  },
};

import { api } from "./api";

export type UserProfile = {
  id: string;
  name: string;
  email: string;
  role: string;
  phone: string;
  bio: string;
  image: string;
  imageUrl: string;
  emailVerified: boolean;
  createdAt: string | null;
  updatedAt: string | null;
};

export type UpdateMyProfileInput = {
  name?: string;
  phone?: string;
  bio?: string;
  image?: string;
};

type ApiSuccessEnvelope<T> = {
  success: true;
  message: string;
  data: T;
};

export const userService = {
  async getMyProfile(): Promise<UserProfile> {
    const response = await api.get<ApiSuccessEnvelope<UserProfile>>("/users/me");
    return response.data;
  },

  async updateMyProfile(input: UpdateMyProfileInput): Promise<UserProfile> {
    const response = await api.patch<ApiSuccessEnvelope<UserProfile>>("/users/me", input);
    return response.data;
  },
};

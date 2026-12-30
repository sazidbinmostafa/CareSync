import type { Slot, SlotStatus } from "@/types/slot";
import { api } from "./api";
import { apiFetch } from "./api-fetch";

export type SlotDto = Slot & {
  id?: string;
  consultationMode?: string;
  startAt?: string;
  endAt?: string;
};

export type CreateSlotInput = {
  date: string;
  startTime: string;
  endTime: string;
  consultationFee?: number;
  consultationMode?: string;
  status?: "available" | "blocked";
  kind?: "available" | "blocked";
};

export type UpdateSlotInput = Partial<CreateSlotInput>;

type ApiEnvelope<T> = {
  data: T;
  slots?: SlotDto[];
  total?: number;
};

function normalizeSlot(raw: SlotDto): SlotDto {
  return {
    ...raw,
    _id: String(raw._id ?? raw.id),
    status: raw.status as SlotStatus,
  };
}

function unwrapSlots(response: ApiEnvelope<SlotDto[]>): SlotDto[] {
  const list = Array.isArray(response.data) ? response.data : response.slots;
  return Array.isArray(list) ? list.map(normalizeSlot) : [];
}

export const slotService = {
  async listMySlots(query: { status?: SlotStatus; date?: string; from?: string; to?: string } = {}) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (value) params.set(key, String(value));
    }
    const qs = params.toString();
    const response = await api.get<ApiEnvelope<SlotDto[]>>(`/slots/my${qs ? `?${qs}` : ""}`);
    return unwrapSlots(response);
  },

  async create(input: CreateSlotInput): Promise<SlotDto> {
    const response = await api.post<ApiEnvelope<SlotDto>>("/slots", input);
    return normalizeSlot(response.data);
  },

  async update(id: string, input: UpdateSlotInput): Promise<SlotDto> {
    const response = await api.patch<ApiEnvelope<SlotDto>>(`/slots/${encodeURIComponent(id)}`, input);
    return normalizeSlot(response.data);
  },

  async remove(id: string): Promise<void> {
    await api.delete<ApiEnvelope<{ id: string; deleted: boolean }>>(`/slots/${encodeURIComponent(id)}`);
  },

  async block(id: string): Promise<SlotDto> {
    const response = await api.patch<ApiEnvelope<SlotDto>>(`/slots/${encodeURIComponent(id)}/block`, {});
    return normalizeSlot(response.data);
  },

  async unblock(id: string): Promise<SlotDto> {
    const response = await api.patch<ApiEnvelope<SlotDto>>(`/slots/${encodeURIComponent(id)}/unblock`, {});
    return normalizeSlot(response.data);
  },

  async listPublicForDoctor(doctorId: string, query: { date?: string; from?: string; to?: string } = {}) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (value) params.set(key, String(value));
    }
    const qs = params.toString();
    const response = await apiFetch<ApiEnvelope<SlotDto[]>>(
      `/slots/doctor/${encodeURIComponent(doctorId)}${qs ? `?${qs}` : ""}`,
      { auth: false },
    );
    return unwrapSlots(response);
  },
};

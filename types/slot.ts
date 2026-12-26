export type SlotStatus = "available" | "held" | "booked" | "blocked";

export interface Slot {
  _id: string;
  doctorId: string;
  date: string;
  startTime: string;
  endTime: string;
  consultationFee: number;
  status: SlotStatus;
  holdExpiresAt?: string | null;
  createdAt: string;
  updatedAt: string;
}
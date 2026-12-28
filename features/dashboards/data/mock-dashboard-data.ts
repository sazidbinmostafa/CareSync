import type {
  Appointment,
  AppointmentStatus,
  ConsultationType,
  DashboardActivity,
  DoctorProfile,
  ScheduleSlot,
} from "@/types/dashboard";
import {
  addDaysToKey,
  formatDateLabel,
  timeToMinutes,
} from "@/features/dashboards/utils/date-time";

export const mockDoctorProfile: DoctorProfile = {
  id: "dr-nadia-rahman",
  name: "Dr. Nadia Rahman",
  email: "nadia.rahman@caresync.health",
  phone: "+880 1711-234567",
  image: "/images/doctors/hero-doctor.png",
  specialization: "Cardiologist",
  department: "Cardiology",
  qualifications: "MBBS, FCPS (Cardiology), MRCP (UK)",
  experienceYears: 12,
  consultationFee: 1200,
  bio: "Board-certified cardiologist focused on preventive heart care, hypertension management, and long-term cardiac wellness. Committed to clear communication and evidence-based treatment plans for every patient.",
  practiceLocation: "Mirpur DOHS Health Complex, House 24, Road 7",
  city: "Dhaka",
  verified: true,
  rating: 4.9,
  reviews: 128,
};

export const SLOT_TIME_TEMPLATE = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "16:00",
  "16:30",
  "17:00",
  "17:30",
  "18:00",
  "18:30",
] as const;

function endOfSlot(startTime: string, durationMinutes = 30): string {
  const total = timeToMinutes(startTime) + durationMinutes;
  const h = String(Math.floor(total / 60)).padStart(2, "0");
  const m = String(total % 60).padStart(2, "0");
  return `${h}:${m}`;
}

interface AppointmentSeed {
  dayOffset: number;
  startTime: string;
  status: AppointmentStatus;
  patientName: string;
  patientAge: number;
  reason: string;
  consultationType?: ConsultationType;
  fee?: number;
  notes?: string;
  bookedDaysBefore?: number;
}

const appointmentSeeds: AppointmentSeed[] = [
  // Older history across the last 12 months (powers monthly revenue & trend charts)
  { dayOffset: -322, startTime: "09:30", status: "completed", patientName: "Rezaul Karim", patientAge: 52, reason: "Chest discomfort checkup", fee: 1100 },
  { dayOffset: -316, startTime: "17:00", status: "completed", patientName: "Tania Sultana", patientAge: 41, reason: "Blood pressure review", fee: 1100 },
  { dayOffset: -292, startTime: "10:00", status: "completed", patientName: "Mahmudul Hasan", patientAge: 58, reason: "ECG follow-up", fee: 1100 },
  { dayOffset: -288, startTime: "11:30", status: "completed", patientName: "Salma Begum", patientAge: 63, reason: "Palpitation consultation", fee: 1100 },
  { dayOffset: -283, startTime: "16:30", status: "completed", patientName: "Kamrul Islam", patientAge: 47, reason: "Hypertension management", fee: 1100 },
  { dayOffset: -260, startTime: "09:00", status: "completed", patientName: "Nusrat Jahan", patientAge: 36, reason: "Routine cardiac screening", fee: 1100 },
  { dayOffset: -255, startTime: "18:00", status: "completed", patientName: "Shahidul Alam", patientAge: 61, reason: "Post-angioplasty follow-up", fee: 1100 },
  { dayOffset: -232, startTime: "10:30", status: "completed", patientName: "Ferdousi Akter", patientAge: 49, reason: "High cholesterol review", fee: 1100 },
  { dayOffset: -226, startTime: "16:00", status: "completed", patientName: "Tanvir Ahmed", patientAge: 44, reason: "Chest tightness evaluation", fee: 1100 },
  { dayOffset: -222, startTime: "11:00", status: "completed", patientName: "Rasheda Khatun", patientAge: 55, reason: "Medication adjustment", fee: 1100 },
  { dayOffset: -219, startTime: "17:30", status: "completed", patientName: "Biplob Kumar", patientAge: 39, reason: "Sports cardiac clearance", fee: 1100 },
  { dayOffset: -198, startTime: "09:30", status: "completed", patientName: "Sharmin Sultana", patientAge: 45, reason: "Shortness of breath", fee: 1200 },
  { dayOffset: -193, startTime: "16:30", status: "completed", patientName: "Aminul Hoque", patientAge: 67, reason: "Coronary risk assessment", fee: 1200 },
  { dayOffset: -188, startTime: "10:00", status: "completed", patientName: "Momena Begum", patientAge: 53, reason: "Blood pressure follow-up", fee: 1200 },
  { dayOffset: -165, startTime: "11:30", status: "completed", patientName: "Jahangir Alam", patientAge: 59, reason: "Echocardiogram review", fee: 1200 },
  { dayOffset: -159, startTime: "17:00", status: "completed", patientName: "Farhana Yasmin", patientAge: 38, reason: "Heart palpitations", fee: 1200 },
  { dayOffset: -154, startTime: "10:30", status: "completed", patientName: "Delwar Hossain", patientAge: 62, reason: "Diabetic cardiac check", fee: 1200 },
  { dayOffset: -150, startTime: "18:30", status: "completed", patientName: "Laila Arifin", patientAge: 43, reason: "Preventive heart checkup", fee: 1200 },
  { dayOffset: -136, startTime: "09:00", status: "completed", patientName: "Sabbir Rahman", patientAge: 35, reason: "Chest pain consultation", fee: 1200 },
  { dayOffset: -130, startTime: "16:00", status: "completed", patientName: "Rokeya Begum", patientAge: 64, reason: "Hypertension follow-up", fee: 1200 },
  { dayOffset: -126, startTime: "11:00", status: "completed", patientName: "Nasir Uddin", patientAge: 50, reason: "Cholesterol management", fee: 1200 },
  { dayOffset: -103, startTime: "09:30", status: "completed", patientName: "Taslima Nasrin", patientAge: 46, reason: "Cardiac wellness check", fee: 1200 },
  { dayOffset: -98, startTime: "17:30", status: "completed", patientName: "Enamul Haque", patientAge: 57, reason: "ECG & blood pressure review", fee: 1200 },
  { dayOffset: -93, startTime: "10:00", status: "completed", patientName: "Ruma Chowdhury", patientAge: 42, reason: "Irregular heartbeat", fee: 1200 },
  { dayOffset: -72, startTime: "16:30", status: "completed", patientName: "Golam Mostafa", patientAge: 60, reason: "Cardiac follow-up", fee: 1200 },
  { dayOffset: -67, startTime: "11:30", status: "completed", patientName: "Shirin Akhter", patientAge: 48, reason: "Blood pressure management", fee: 1200 },
  { dayOffset: -62, startTime: "18:00", status: "completed", patientName: "Helal Uddin", patientAge: 51, reason: "Chest heaviness", fee: 1200 },
  { dayOffset: -58, startTime: "09:00", status: "completed", patientName: "Moriom Khatun", patientAge: 39, reason: "Preventive screening", fee: 1200 },
  { dayOffset: -42, startTime: "10:30", status: "completed", patientName: "Anwar Hossain", patientAge: 66, reason: "Post-discharge review", fee: 1200 },
  { dayOffset: -37, startTime: "17:00", status: "completed", patientName: "Sabina Yeasmin", patientAge: 44, reason: "Palpitation follow-up", fee: 1200 },
  { dayOffset: -31, startTime: "09:30", status: "completed", patientName: "Khaled Mahmud", patientAge: 53, reason: "Hypertension check", fee: 1200 },
  { dayOffset: -27, startTime: "11:00", status: "completed", patientName: "Nargis Sultana", patientAge: 50, reason: "Lipid profile review", fee: 1200 },
  { dayOffset: -20, startTime: "16:00", status: "completed", patientName: "Selim Reza", patientAge: 45, reason: "Chest discomfort", fee: 1200 },
  { dayOffset: -15, startTime: "10:00", status: "completed", patientName: "Halima Khatun", patientAge: 58, reason: "Cardiac checkup", fee: 1200 },
  { dayOffset: -11, startTime: "17:30", status: "completed", patientName: "Masud Rana", patientAge: 37, reason: "Heart rate irregularity", fee: 1200 },
  { dayOffset: -8, startTime: "09:30", status: "completed", patientName: "Shilpi Das", patientAge: 33, reason: "Preventive consultation", fee: 1200 },
  { dayOffset: -6, startTime: "11:30", status: "completed", patientName: "Abdur Rob", patientAge: 61, reason: "Blood pressure review", fee: 1200 },
  { dayOffset: -5, startTime: "16:30", status: "completed", patientName: "Farzana Hoque", patientAge: 40, reason: "Shortness of breath on exertion", fee: 1200 },
  { dayOffset: -3, startTime: "10:30", status: "rejected", patientName: "Liton Mia", patientAge: 29, reason: "Minor chest concern", notes: "Requested outside clinic hours.", bookedDaysBefore: 4 },
  { dayOffset: -2, startTime: "17:00", status: "completed", patientName: "Sultana Razia", patientAge: 54, reason: "ECG follow-up", fee: 1200 },
  { dayOffset: -1, startTime: "09:00", status: "completed", patientName: "Hasibul Islam", patientAge: 48, reason: "Hypertension follow-up", fee: 1200 },
  { dayOffset: -1, startTime: "18:30", status: "completed", patientName: "Morsheda Begum", patientAge: 60, reason: "Cardiac medication review", fee: 1200 },

  // Today
  { dayOffset: 0, startTime: "09:00", status: "completed", patientName: "Ruhul Amin", patientAge: 56, reason: "Routine blood pressure & ECG check", fee: 1200, bookedDaysBefore: 2 },
  { dayOffset: 0, startTime: "10:00", status: "confirmed", patientName: "Jesmin Ara", patientAge: 43, reason: "Chest tightness and fatigue", consultationType: "In-person", notes: "Bring previous ECG reports.", bookedDaysBefore: 3 },
  { dayOffset: 0, startTime: "11:00", status: "confirmed", patientName: "Sohel Rana", patientAge: 38, reason: "Follow-up on hypertension medication", consultationType: "Online", bookedDaysBefore: 1 },
  { dayOffset: 0, startTime: "16:00", status: "pending", patientName: "Nabila Tabassum", patientAge: 31, reason: "Occasional heart palpitations", consultationType: "In-person", notes: "First consultation on CareSync.", bookedDaysBefore: 0 },
  { dayOffset: 0, startTime: "17:30", status: "pending", patientName: "Mizanur Rahman", patientAge: 64, reason: "Diabetes and high BP cardiac screening", consultationType: "In-person", bookedDaysBefore: 1 },

  // Upcoming requests & confirmed appointments
  { dayOffset: 1, startTime: "09:30", status: "pending", patientName: "Tahmina Hossain", patientAge: 35, reason: "Family history of heart disease screening", consultationType: "In-person", bookedDaysBefore: 1 },
  { dayOffset: 1, startTime: "10:30", status: "confirmed", patientName: "Ahsan Habib", patientAge: 59, reason: "Echocardiogram report review", consultationType: "In-person", notes: "Report attached by patient at clinic desk.", bookedDaysBefore: 4 },
  { dayOffset: 1, startTime: "16:30", status: "pending", patientName: "Popy Akter", patientAge: 27, reason: "Dizziness and rapid heartbeat", consultationType: "Online", bookedDaysBefore: 0 },
  { dayOffset: 2, startTime: "11:00", status: "confirmed", patientName: "Shafiqul Islam", patientAge: 62, reason: "Post-stent quarterly follow-up", consultationType: "In-person", bookedDaysBefore: 5 },
  { dayOffset: 2, startTime: "17:00", status: "pending", patientName: "Rehena Parvin", patientAge: 46, reason: "Elevated blood pressure readings at home", consultationType: "Online", bookedDaysBefore: 2 },
  { dayOffset: 3, startTime: "09:00", status: "confirmed", patientName: "Monirul Islam", patientAge: 51, reason: "Cardiac risk profile review", consultationType: "In-person", bookedDaysBefore: 3 },
  { dayOffset: 3, startTime: "18:00", status: "pending", patientName: "Sadia Afrin", patientAge: 29, reason: "Breathlessness during exercise", consultationType: "Online", bookedDaysBefore: 1 },
  { dayOffset: 5, startTime: "10:00", status: "pending", patientName: "Harun Or Rashid", patientAge: 68, reason: "Swelling in ankles and fatigue", consultationType: "In-person", bookedDaysBefore: 1 },
  { dayOffset: 6, startTime: "16:00", status: "confirmed", patientName: "Chameli Begum", patientAge: 57, reason: "Regular hypertension follow-up", consultationType: "In-person", bookedDaysBefore: 2 },
  { dayOffset: 8, startTime: "11:30", status: "pending", patientName: "Kawsar Ahmed", patientAge: 40, reason: "Second opinion on ECG findings", consultationType: "Online", bookedDaysBefore: 0 },
  { dayOffset: 10, startTime: "09:30", status: "confirmed", patientName: "Ratna Rani Das", patientAge: 49, reason: "Cholesterol & BP review", consultationType: "In-person", bookedDaysBefore: 2 },
];

export function createInitialAppointments(referenceDateKey: string): Appointment[] {
  return appointmentSeeds.map((seed, index) => ({
    id: `apt-${String(index + 1).padStart(3, "0")}`,
    patientName: seed.patientName,
    patientEmail: `${seed.patientName.toLowerCase().replace(/[^a-z]+/g, ".")}@example.com`,
    patientPhone: `+880 17${String(10 + (index % 80)).padStart(2, "0")}-${String(100000 + index * 137).slice(0, 6)}`,
    patientAge: seed.patientAge,
    date: addDaysToKey(referenceDateKey, seed.dayOffset),
    startTime: seed.startTime,
    endTime: endOfSlot(seed.startTime),
    fee: seed.fee ?? 1200,
    status: seed.status,
    consultationType: seed.consultationType ?? "In-person",
    reason: seed.reason,
    notes: seed.notes,
    bookedDayOffset: seed.dayOffset - (seed.bookedDaysBefore ?? 5),
  }));
}

export function createInitialSlots(
  referenceDateKey: string,
  appointments: Appointment[],
): ScheduleSlot[] {
  const slots: ScheduleSlot[] = [];
  let counter = 0;

  for (let dayOffset = -7; dayOffset <= 14; dayOffset += 1) {
    const date = addDaysToKey(referenceDateKey, dayOffset);
    const dayAppointments = appointments.filter((a) => a.date === date && a.status !== "rejected");

    for (const startTime of SLOT_TIME_TEMPLATE) {
      counter += 1;
      const endTime = endOfSlot(startTime);
      const startMin = timeToMinutes(startTime);
      const endMin = timeToMinutes(endTime);
      const matched = dayAppointments.find((a) => {
        const aStart = timeToMinutes(a.startTime);
        const aEnd = timeToMinutes(a.endTime);
        return startMin < aEnd && aStart < endMin;
      });

      let status: ScheduleSlot["status"] = "available";
      if (matched) {
        status = "booked";
      } else if (startTime === "12:00" && Math.abs(dayOffset) % 2 === 0) {
        status = "blocked";
      } else if (startTime === "17:30" && Math.abs(dayOffset) % 3 === 0) {
        status = "blocked";
      }

      slots.push({
        id: `slot-${counter}`,
        date,
        startTime,
        endTime,
        status,
        appointmentId: matched?.id,
      });
    }
  }

  return slots;
}

export function createInitialActivities(referenceDateKey: string): DashboardActivity[] {
  return [
    {
      id: "act-1",
      type: "booking",
      title: "New appointment request",
      description: "Nabila Tabassum requested a consultation for today at 4:00 PM.",
      dayOffset: 0,
      timeLabel: "35 minutes ago",
      status: "pending",
    },
    {
      id: "act-2",
      type: "status",
      title: "Appointment confirmed",
      description: "Ahsan Habib's echocardiogram follow-up confirmed for tomorrow.",
      dayOffset: 0,
      timeLabel: "2 hours ago",
      status: "confirmed",
    },
    {
      id: "act-3",
      type: "booking",
      title: "New appointment request",
      description: "Popy Akter requested an online consultation for tomorrow at 4:30 PM.",
      dayOffset: 0,
      timeLabel: "4 hours ago",
      status: "pending",
    },
    {
      id: "act-4",
      type: "schedule",
      title: "Schedule updated",
      description: `Evening break added on ${formatDateLabel(addDaysToKey(referenceDateKey, 2))}.`,
      dayOffset: -1,
      timeLabel: "Yesterday, 6:15 PM",
    },
    {
      id: "act-5",
      type: "status",
      title: "Consultation completed",
      description: "Completed consultation with Hasibul Islam.",
      dayOffset: -1,
      timeLabel: "Yesterday, 9:45 AM",
      status: "completed",
    },
  ];
}

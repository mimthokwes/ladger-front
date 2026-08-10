// src/features/health/types/health.types.ts

export type BMICategory = "underweight" | "normal" | "overweight" | "obese";

export interface BMIEvaluation {
  bmi: number;
  category: BMICategory;
  label: string;
  isWarning: boolean;
  warningMessage: string;
  idealWeightMin: number;
  idealWeightMax: number;
}

export interface BirthdayDetails {
  age: number | null;
  isBirthdayToday: boolean;
  daysUntilNextBirthday: number | null;
  formattedBirthDate: string | null;
}

export interface HealthProfile {
  id: number;
  userId: number;
  birthDate: string | null;
  gender: string | null;
  bloodType: string | null;
  heightCm: number;
  weightKg: number;
  targetWeightKg: number | null;
  allergies: string | null;
  notes: string | null;
  updatedAt: string;
  bmiEvaluation: BMIEvaluation;
  birthdayDetails: BirthdayDetails;
}

export interface UpdateHealthProfilePayload {
  birthDate?: string | null;
  gender?: string | null;
  bloodType?: string | null;
  heightCm: number;
  weightKg: number;
  targetWeightKg?: number | null;
  allergies?: string | null;
  notes?: string | null;
}

export interface HealthLog {
  id: number;
  userId: number;
  loggedAt: string;
  weightKg: number;
  heightCm: number;
  bmi: number;
  bloodPressure?: string | null;
  heartRate?: number | null;
  notes?: string | null;
}

export interface CreateHealthLogPayload {
  loggedAt?: string;
  weightKg: number;
  heightCm?: number;
  bloodPressure?: string | null;
  heartRate?: number | null;
  notes?: string | null;
}

export type ObligationCategory = "routine" | "appointment" | "habit" | "medical";
export type ObligationFrequency = "once" | "daily" | "weekly" | "monthly" | "yearly";

export interface HealthObligation {
  id: number;
  userId: number;
  title: string;
  category: ObligationCategory;
  frequency: ObligationFrequency;
  targetCount: number;
  completedCount: number;
  dueDate: string | null;
  isCompleted: boolean;
  completedAt: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateObligationPayload {
  title: string;
  category?: ObligationCategory;
  frequency?: ObligationFrequency;
  targetCount?: number;
  dueDate?: string | null;
  notes?: string | null;
}

export interface UpdateObligationPayload {
  title?: string;
  category?: ObligationCategory;
  frequency?: ObligationFrequency;
  targetCount?: number;
  completedCount?: number;
  dueDate?: string | null;
  isCompleted?: boolean;
  notes?: string | null;
}

import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Goal =
  | 'know_period'
  | 'understand_body'
  | 'track_symptoms'
  | 'gather_symptoms'
  | 'get_pregnant'
  | 'im_pregnant'
  | 'manage_perimenopause'
  | 'none';

export type UserProfile = {
  userId?: number;
  name: string;
  email?: string;
  age: number;
  birthYear?: number;
  cycleLength: number;
  periodLength: number;
  lastPeriodStart: string;
  goals: Goal[];
  trackPriorities?: string[];
  periodFrequency?: 'regular' | 'irregular' | 'none' | 'unknown';
  healthConditions?: string[];
  birthControl?: string;
  medications?: string[];
  reminderEnabled?: boolean;
  reminderDaysBefore?: number;
  reminderTime?: string;
  reminderMessage?: string;
  reminderSound?: boolean;
  onboarded: boolean;
  theme?: 'light' | 'dark';
  timezone?: string;
  weightKg?: number;
  heightCm?: number;
  activityLevel?: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  dietaryPreference?: 'veg' | 'non_veg' | 'vegan' | 'other';
  dietaryRestrictions?: string[];
  sleepGoalHours?: number;
  typicalSleepHours?: number;
  waterIntakeGoalMl?: number;
  stressLevelBaseline?: number;
  pregnancyStatus?: 'not_pregnant' | 'pregnant' | 'trying_to_conceive' | 'postpartum' | 'unknown';
};

export type LogEntry = {
  date: string;
  flow?: 'none' | 'light' | 'medium' | 'heavy';
  mood?: string[];
  symptoms?: string[];
  note?: string;
  sleepHours?: number;
  waterIntakeMl?: number;
  exerciseMinutes?: number;
  exerciseType?: string;
  weightKg?: number;
  stressLevel?: number;
  basalBodyTemp?: number;
  painLevel?: number;
};

const KEY_PROFILE = 'luna:profile';
const KEY_LOGS = 'luna:logs';

function createUserId(): number {
  return Date.now();
}

export const defaultProfile: UserProfile = {
  userId: createUserId(),
  name: 'Aanya',
  age: 29,
  cycleLength: 28,
  periodLength: 5,
  lastPeriodStart: '2026-08-01',
  goals: [],
  onboarded: false,
  theme: 'dark',
};

export async function loadProfile(): Promise<UserProfile> {
  try {
    const raw = await AsyncStorage.getItem(KEY_PROFILE);
    if (!raw) return defaultProfile;
    const profile = { ...defaultProfile, ...JSON.parse(raw) };
    if (typeof profile.userId === 'number' && Number.isInteger(profile.userId)) return profile;
    const withUserId = { ...profile, userId: createUserId() };
    await saveProfile(withUserId);
    return withUserId;
  } catch {
    return defaultProfile;
  }
}

export async function saveProfile(p: UserProfile): Promise<void> {
  await AsyncStorage.setItem(KEY_PROFILE, JSON.stringify(p));
}

export async function loadLogs(): Promise<Record<string, LogEntry>> {
  try {
    const raw = await AsyncStorage.getItem(KEY_LOGS);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export async function saveLog(entry: LogEntry): Promise<Record<string, LogEntry>> {
  const logs = await loadLogs();
  logs[entry.date] = { ...logs[entry.date], ...entry };
  await AsyncStorage.setItem(KEY_LOGS, JSON.stringify(logs));
  return logs;
}

export function useProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  useEffect(() => {
    loadProfile().then(setProfile);
  }, []);
  const update = async (patch: Partial<UserProfile>) => {
    const next = { ...(profile ?? defaultProfile), ...patch };
    setProfile(next);
    await saveProfile(next);
  };
  return { profile, update };
}

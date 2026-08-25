import { Goal, LogEntry, UserProfile } from './store';

export const APP_VERSION = '1.0.0';

const BASE_URL = 'https://women-health-backend-team-bread.nadamkrishna.workers.dev/api';

export class ApiError extends Error {
  code: string;
  status: number;
  retryAfter?: number;

  constructor(status: number, code: string, message?: string, retryAfter?: number) {
    super(message ?? code);
    this.status = status;
    this.code = code;
    this.retryAfter = retryAfter;
  }
}

async function request<T>(path: string, options: RequestInit = {}, allowRetryOn429 = true): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers ?? {}) },
  });

  if (res.status === 429 && allowRetryOn429) {
    const retryAfter = Number(res.headers.get('Retry-After') ?? '1');
    await new Promise<void>((resolve) => setTimeout(resolve, Math.min(retryAfter, 5) * 1000));
    return request<T>(path, options, false);
  }

  if (!res.ok) {
    let body: { error?: string; message?: string } = {};
    try {
      body = await res.json();
    } catch {
      // non-JSON error body, ignore
    }
    throw new ApiError(res.status, body.error ?? 'unknown_error', body.message);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

export type ServerProfile = {
  userId: number;
  name: string;
  email?: string | null;
  age: number;
  birthYear?: number | null;
  cycleLength: number;
  periodLength: number;
  lastPeriodStart: string;
  goals: Goal[];
  trackPriorities?: string[] | null;
  periodFrequency?: UserProfile['periodFrequency'] | null;
  healthConditions?: string[] | null;
  birthControl?: string | null;
  medications?: string[] | null;
  reminderEnabled?: boolean | null;
  reminderDaysBefore?: number | null;
  reminderTime?: string | null;
  reminderMessage?: string | null;
  reminderSound?: boolean | null;
  onboarded: boolean;
  theme?: 'light' | 'dark' | null;
  timezone?: string | null;
  weightKg?: number | null;
  heightCm?: number | null;
  activityLevel?: UserProfile['activityLevel'] | null;
  dietaryPreference?: UserProfile['dietaryPreference'] | null;
  dietaryRestrictions?: string[] | null;
  sleepGoalHours?: number | null;
  typicalSleepHours?: number | null;
  waterIntakeGoalMl?: number | null;
  stressLevelBaseline?: number | null;
  pregnancyStatus?: UserProfile['pregnancyStatus'] | null;
  updatedAt?: string;
};

export type VersionInfo = {
  version: string;
  minSupportedVersion: string;
  updatedAt: string;
};

export function getVersion(): Promise<VersionInfo> {
  return request<VersionInfo>('/version');
}

/** true if `installed` is strictly below `required`, comparing dot-separated numeric parts. */
export function isVersionBelow(installed: string, required: string): boolean {
  const a = installed.split('.').map(Number);
  const b = required.split('.').map(Number);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const x = a[i] ?? 0;
    const y = b[i] ?? 0;
    if (x !== y) return x < y;
  }
  return false;
}

type CreateUserBody = Omit<Partial<UserProfile>, 'goals'> & {
  name: string;
  age: number;
  cycleLength: number;
  periodLength: number;
  lastPeriodStart: string;
  goals: Goal[];
  onboarded: boolean;
};

export async function createUser(profile: CreateUserBody): Promise<{ userId: number; profile: ServerProfile }> {
  return request('/users', { method: 'POST', body: JSON.stringify(profile) });
}

export async function getUserIdByEmail(email: string): Promise<{ userId: number }> {
  return request(`/users/by-email?email=${encodeURIComponent(email)}`);
}

export async function getProfile(userId: number): Promise<{ profile: ServerProfile }> {
  return request(`/users/${userId}/profile`);
}

export async function patchProfile(
  userId: number,
  patch: Partial<UserProfile>,
): Promise<{ profile: ServerProfile }> {
  return request(`/users/${userId}/profile`, { method: 'PATCH', body: JSON.stringify(patch) });
}

export type ServerLog = {
  id: number;
  userId: number;
  date: string;
  flow: LogEntry['flow'] | null;
  mood: string[];
  symptoms: string[];
  note: string | null;
  sleepHours: number | null;
  waterIntakeMl: number | null;
  exerciseMinutes: number | null;
  exerciseType: string | null;
  weightKg: number | null;
  stressLevel: number | null;
  basalBodyTemp: number | null;
  painLevel: number | null;
  updatedAt: string;
};

export async function getLogs(userId: number): Promise<{ logs: ServerLog[] }> {
  return request(`/users/${userId}/logs`);
}

export async function putLog(
  userId: number,
  date: string,
  entry: Omit<LogEntry, 'date'>,
): Promise<{ log: ServerLog }> {
  return request(`/users/${userId}/logs/${date}`, { method: 'PUT', body: JSON.stringify(entry) });
}

/** Maps a server profile payload onto our local UserProfile shape (drops userId, coerces nulls to undefined). */
export function serverProfileToLocal(p: ServerProfile): Partial<UserProfile> {
  return {
    name: p.name,
    email: p.email ?? undefined,
    age: p.age,
    birthYear: p.birthYear ?? undefined,
    cycleLength: p.cycleLength,
    periodLength: p.periodLength,
    lastPeriodStart: p.lastPeriodStart,
    goals: p.goals,
    trackPriorities: p.trackPriorities ?? undefined,
    periodFrequency: p.periodFrequency ?? undefined,
    healthConditions: p.healthConditions ?? undefined,
    birthControl: p.birthControl ?? undefined,
    medications: p.medications ?? undefined,
    reminderEnabled: p.reminderEnabled ?? undefined,
    reminderDaysBefore: p.reminderDaysBefore ?? undefined,
    reminderTime: p.reminderTime ?? undefined,
    reminderMessage: p.reminderMessage ?? undefined,
    reminderSound: p.reminderSound ?? undefined,
    onboarded: p.onboarded,
    theme: p.theme ?? undefined,
    timezone: p.timezone ?? undefined,
    weightKg: p.weightKg ?? undefined,
    heightCm: p.heightCm ?? undefined,
    activityLevel: p.activityLevel ?? undefined,
    dietaryPreference: p.dietaryPreference ?? undefined,
    dietaryRestrictions: p.dietaryRestrictions ?? undefined,
    sleepGoalHours: p.sleepGoalHours ?? undefined,
    typicalSleepHours: p.typicalSleepHours ?? undefined,
    waterIntakeGoalMl: p.waterIntakeGoalMl ?? undefined,
    stressLevelBaseline: p.stressLevelBaseline ?? undefined,
    pregnancyStatus: p.pregnancyStatus ?? undefined,
  };
}

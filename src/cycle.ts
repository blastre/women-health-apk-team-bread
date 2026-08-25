import { UserProfile } from './store';

export type DayInfo = {
  date: Date;
  ymd: string;
  isPeriod: boolean;
  isPredictedPeriod: boolean;
  isFertile: boolean;
  isOvulation: boolean;
  isPMS: boolean;
  cycleDay: number;
};

export const PMS_DAYS = 5;

export function ymd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function parseYmd(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function daysBetween(a: Date, b: Date): number {
  const ms = b.getTime() - a.getTime();
  return Math.round(ms / (1000 * 60 * 60 * 24));
}

export function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

export function nextPeriodStart(profile: UserProfile, today: Date): Date {
  const last = parseYmd(profile.lastPeriodStart);
  const diff = daysBetween(last, today);
  const cycles = Math.floor(diff / profile.cycleLength);
  const nextStart = addDays(last, (cycles + 1) * profile.cycleLength);
  if (nextStart < today) return addDays(nextStart, profile.cycleLength);
  return nextStart;
}

export function daysUntilNextPeriod(profile: UserProfile, today: Date): number {
  return Math.max(0, daysBetween(today, nextPeriodStart(profile, today)));
}

export function currentPhase(profile: UserProfile, today: Date): { key: string; label: string; note: string } {
  const day = cycleDayFor(profile, today);
  // Ovulation window boundaries must match fertileWindow()'s fixed-luteal-phase
  // method (ovulation ≈ cycleLength - 14), not a naive cycleLength/2 midpoint —
  // those two formulas only agree for ~28-day cycles and drift apart badly for
  // longer or shorter ones, which would desync this label from the calendar's
  // actual predicted fertile/ovulation days.
  const { start: fertileStart, end: fertileEnd } = fertileWindow(profile);
  if (day <= profile.periodLength) return { key: 'menstrual', label: 'Menstrual phase', note: 'rest & restore' };
  if (day < fertileStart) return { key: 'follicular', label: 'Follicular phase', note: 'energy rising' };
  if (day <= fertileEnd) return { key: 'ovulation', label: 'Ovulation window', note: 'peak energy' };
  return { key: 'luteal', label: 'Mid-luteal phase', note: 'energy dips' };
}

export function cycleDayFor(profile: UserProfile, today: Date): number {
  const last = parseYmd(profile.lastPeriodStart);
  const diff = daysBetween(last, today);
  const day = (diff % profile.cycleLength) + 1;
  return day <= 0 ? day + profile.cycleLength : day;
}

export function fertileWindow(profile: UserProfile): { ovulationDay: number; start: number; end: number } {
  const ovulationDay = profile.cycleLength - 14;
  return { ovulationDay, start: ovulationDay - 4, end: ovulationDay + 1 };
}

/** The calendar date of day 1 of the cycle `date` currently falls in. */
export function currentCycleStart(profile: UserProfile, date: Date): Date {
  return addDays(date, -(cycleDayFor(profile, date) - 1));
}

export function dayInfo(profile: UserProfile, date: Date, actualPeriods: string[] = []): DayInfo {
  const day = cycleDayFor(profile, date);
  const key = ymd(date);
  const isActualPeriod = actualPeriods.includes(key);
  const isPeriodByCycle = day <= profile.periodLength;
  const { start: fertileStart, end: fertileEnd, ovulationDay } = fertileWindow(profile);
  const isFertile = day >= fertileStart && day <= fertileEnd;
  return {
    date,
    ymd: key,
    isPeriod: isActualPeriod,
    isPredictedPeriod: !isActualPeriod && isPeriodByCycle,
    isFertile,
    isOvulation: day === ovulationDay,
    isPMS: !isPeriodByCycle && !isFertile && day > profile.cycleLength - PMS_DAYS,
    cycleDay: day,
  };
}

export function monthGrid(year: number, month: number): Date[] {
  const first = new Date(year, month, 1);
  const startDow = first.getDay();
  const cells: Date[] = [];
  for (let i = 0; i < startDow; i++) cells.push(addDays(first, -(startDow - i)));
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
  while (cells.length % 7 !== 0) cells.push(addDays(cells[cells.length - 1], 1));
  return cells;
}

export function monthLabel(year: number, month: number): string {
  return new Date(year, month, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function shortDate(d: Date): string {
  return d.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'short' });
}

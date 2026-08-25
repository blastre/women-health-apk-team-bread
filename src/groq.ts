import { ServerLog } from './api';
import { UserProfile } from './store';

// Hackathon-only: this key is bundled into the client APK, not a server secret.
// Fine for a demo build; would need to move behind our own backend before any real ship.
const GROQ_API_KEY = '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';
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'openai/gpt-oss-120b';

export type CycleInsights = {
  phaseTitle: string;
  summary: string;
  commonExperiences: string[];
  hormones: { fsh: string; lh: string; pg: string; e2: string };
  morePhaseInfo: string;
};

const SYSTEM_PROMPT = `You are a menstrual-health education assistant embedded in a period tracking app called Swasthi.
Given a user's current cycle position and their recent self-logged data, produce a JSON object describing what's
physiologically typical for their phase, lightly personalized by anything relevant in their recent logs.

Respond with ONLY a JSON object (no markdown fences, no commentary), matching this exact shape:
{
  "phaseTitle": string,          // e.g. "It's your early follicular phase" — warm, short
  "summary": string,             // REQUIRED: 3-4 full sentences (at least 60 words) covering what's hormonally
                                  // happening right now, why, and one concrete way it may show up day-to-day.
                                  // Never return a one-liner — this is the main content the user reads.
  "commonExperiences": string[], // EXACTLY 3 short bullets, no more and no fewer, on what people commonly feel
                                  // in this phase; prefer referencing the user's own recently logged
                                  // symptoms/moods if any match
  "hormones": {                  // one or two words each, standard physiology for this cycle day/phase
    "fsh": string, "lh": string, "pg": string, "e2": string
  },
  "morePhaseInfo": string        // REQUIRED: 5-7 full sentences, a deeper explainer for a "more info" expandable
                                  // section — go beyond the summary, don't repeat it
}

Rules: educational and general only, never diagnostic, warm and non-alarmist tone, no medical claims beyond
standard cycle physiology, no markdown formatting inside string values. Every field is required and must meet
its length requirement — do not abbreviate or skip content to save space.`;

function buildUserPrompt(input: {
  profile: UserProfile;
  phaseKey: string;
  cycleDay: number;
  daysUntilNextPeriod: number;
  recentLogs: ServerLog[];
}): string {
  const { profile, phaseKey, cycleDay, daysUntilNextPeriod, recentLogs } = input;
  const data = {
    cycleDay,
    cycleLength: profile.cycleLength,
    periodLength: profile.periodLength,
    phaseKey,
    daysUntilNextPeriod,
    activityLevel: profile.activityLevel,
    stressLevelBaseline: profile.stressLevelBaseline,
    pregnancyStatus: profile.pregnancyStatus,
    recentLogs: recentLogs.slice(-7).map((l) => ({
      date: l.date,
      flow: l.flow,
      mood: l.mood,
      symptoms: l.symptoms,
      sleepHours: l.sleepHours,
      stressLevel: l.stressLevel,
      painLevel: l.painLevel,
    })),
  };
  return `User cycle + recent log data:\n${JSON.stringify(data)}`;
}

export async function getCycleInsights(input: {
  profile: UserProfile;
  phaseKey: string;
  cycleDay: number;
  daysUntilNextPeriod: number;
  recentLogs: ServerLog[];
}): Promise<CycleInsights> {
  const res = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0.4,
      // This model spends a large, variable share of its budget on internal
      // reasoning tokens before writing the actual JSON answer — 1200 was
      // observed truncating mid-object (finish_reason "length").
      max_tokens: 3000,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: buildUserPrompt(input) },
      ],
    }),
  });

  if (!res.ok) {
    const errBody = await res.text().catch(() => '');
    throw new Error(`groq_${res.status}: ${errBody.slice(0, 300)}`);
  }
  const data = await res.json();
  const choice = data.choices?.[0];
  const content = choice?.message?.content;
  if (!content) throw new Error('groq_empty_response');
  // The model is instructed not to wrap output in markdown fences, but strip
  // them defensively — some responses still include ```json ... ``` fences.
  const cleaned = content.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '');
  if (choice.finish_reason === 'length') {
    throw new Error('groq_truncated');
  }
  return JSON.parse(cleaned) as CycleInsights;
}

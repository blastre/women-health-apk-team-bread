import { ServerLog } from './api';

const OCR_AND_LOG_URL = 'https://sih-2026-agents.onrender.com/ocr-and-log';

export type MedicalDocExtract = {
  raw_text: string;
  summary: string;
  medications: string[];
  diagnoses: string[];
  symptoms: string[];
  doctor: string | null;
  date: string | null;
  tests: string[];
  recommendations: string[];
};

export type OcrAndLogResult = {
  date: string;
  extracted: MedicalDocExtract;
  updatedLog: ServerLog;
};

/** Scans a medical document and merges the extracted findings into that day's server log. */
export async function runMedicalOcrAndLog(
  userId: number,
  file: { uri: string; name: string; type: string },
  logDate?: string,
): Promise<OcrAndLogResult> {
  const form = new FormData();
  form.append('user_id', String(userId));
  // React Native's fetch/FormData expects this {uri,name,type} shape for file parts.
  form.append('file', file as any);
  form.append('log_date', logDate ?? '');

  const res = await fetch(OCR_AND_LOG_URL, {
    method: 'POST',
    headers: { accept: 'application/json' },
    body: form,
  });

  if (!res.ok) throw new Error(`ocr_${res.status}`);
  const data = await res.json();
  if (!data.success) throw new Error('ocr_unsuccessful');
  return {
    date: data.date,
    extracted: data.extracted as MedicalDocExtract,
    updatedLog: data.updated_log.log as ServerLog,
  };
}

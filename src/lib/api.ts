import type { LookupResponse, PaperIds } from './types';

export const API_BASE = (import.meta.env.WXT_API_BASE || 'http://127.0.0.1:8787').replace(/\/+$/, '');

const TIMEOUT_MS = 12000;

export async function lookupPaper(ids: PaperIds): Promise<LookupResponse> {
  const params = new URLSearchParams();
  if (ids.arxivId) params.set('arxiv', ids.arxivId);
  if (ids.doi) params.set('doi', ids.doi);

  const res = await fetch(`${API_BASE}/lookup?${params}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`El servidor respondió ${res.status}`);
  return (await res.json()) as LookupResponse;
}

import { apiGetAuthed } from './api';

/** Backend consent-status shape (snake_case). */
interface ConsentStatusResponse {
  current_version: string;
  needs_reacceptance: boolean;
  change_summary_uk: string | null;
  severity: 'minor' | 'major' | null;
}

export interface ConsentStatus {
  currentVersion: string;
  needsReacceptance: boolean;
  changeSummaryUk: string | null;
}

/**
 * Fetch whether the signed-in user must re-accept updated legal docs (E1-S13).
 * Requires a valid access token.
 */
export async function getConsentStatus(): Promise<ConsentStatus> {
  const res = await apiGetAuthed<ConsentStatusResponse>('/api/v1/users/me/consent-status');
  return {
    currentVersion: res.current_version,
    needsReacceptance: res.needs_reacceptance,
    changeSummaryUk: res.change_summary_uk,
  };
}

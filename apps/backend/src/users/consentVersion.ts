import { CONSENT_VERSION } from '../config/constants';

/**
 * Consent-version resolution (E1-S13). Pure + DB-free. The "current" consent
 * version is the version of the most recently published **major** legal document
 * — minor publications (typo/formatting) do NOT bump it, so they never force
 * re-acceptance (AC #7). A user must re-accept when their last accepted version
 * differs from the current one.
 *
 * `CONSENT_VERSION` ('1.0') is the baseline when `legal_documents` is empty (e.g.
 * pre-launch / fresh DB), so the initial onboarding consent (E1-S4) lines up.
 */
export const BASELINE_CONSENT_VERSION = CONSENT_VERSION;

export type LegalSeverity = 'minor' | 'major';

export interface LegalDocRow {
  version: string;
  severity: string;
  publishedAt: Date;
  changeSummaryUk: string | null;
}

export interface ConsentStatus {
  currentVersion: string;
  needsReacceptance: boolean;
  changeSummaryUk: string | null;
  severity: LegalSeverity | null;
}

/** The current required consent version = latest published `major` doc, else baseline. */
export function currentConsentVersion(docs: LegalDocRow[]): string {
  const latest = latestMajor(docs);
  return latest?.version ?? BASELINE_CONSENT_VERSION;
}

function latestMajor(docs: LegalDocRow[]): LegalDocRow | undefined {
  return docs
    .filter((d) => d.severity === 'major')
    .sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime())[0];
}

export function resolveConsentStatus(
  lastAccepted: string | null,
  docs: LegalDocRow[],
): ConsentStatus {
  const latest = latestMajor(docs);
  const currentVersion = latest?.version ?? BASELINE_CONSENT_VERSION;
  return {
    currentVersion,
    // Re-acceptance is required ONLY when a major legal doc has actually been
    // published and the user's accepted version is behind it. When no major doc
    // exists (baseline state), there is nothing to re-accept — this avoids
    // nagging legacy/null users with an empty modal and, critically, avoids
    // routing a not-yet-onboarded user (last_consent_version = null) into the
    // re-accept flow, which would skip the rest of onboarding.
    needsReacceptance: latest !== undefined && lastAccepted !== currentVersion,
    changeSummaryUk: latest?.changeSummaryUk ?? null,
    severity: latest ? 'major' : null,
  };
}

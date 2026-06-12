import {
  BASELINE_CONSENT_VERSION,
  currentConsentVersion,
  resolveConsentStatus,
  type LegalDocRow,
} from '../users/consentVersion';

const doc = (version: string, severity: string, when: string, summary = ''): LegalDocRow => ({
  version,
  severity,
  publishedAt: new Date(when),
  changeSummaryUk: summary || null,
});

describe('currentConsentVersion (E1-S13)', () => {
  it('falls back to the baseline when there are no documents', () => {
    expect(currentConsentVersion([])).toBe(BASELINE_CONSENT_VERSION);
  });

  it('returns the latest major version', () => {
    const docs = [doc('1.0', 'major', '2026-01-01'), doc('2.0', 'major', '2026-06-01')];
    expect(currentConsentVersion(docs)).toBe('2.0');
  });

  it('ignores minor publications (no version bump → no re-prompt)', () => {
    const docs = [
      doc('2.0', 'major', '2026-06-01'),
      doc('2.1', 'minor', '2026-06-10'), // newer but minor
    ];
    expect(currentConsentVersion(docs)).toBe('2.0');
  });
});

describe('resolveConsentStatus (E1-S13)', () => {
  it('needs re-acceptance when the accepted version is behind the current major', () => {
    const docs = [doc('2.0', 'major', '2026-06-01', 'Оновили розділ про дані')];
    const status = resolveConsentStatus('1.0', docs);
    expect(status).toEqual({
      currentVersion: '2.0',
      needsReacceptance: true,
      changeSummaryUk: 'Оновили розділ про дані',
      severity: 'major',
    });
  });

  it('does not need re-acceptance when already on the current version', () => {
    const docs = [doc('2.0', 'major', '2026-06-01')];
    expect(resolveConsentStatus('2.0', docs).needsReacceptance).toBe(false);
  });

  it('a minor-only change after acceptance does not trigger re-acceptance', () => {
    const docs = [doc('2.0', 'major', '2026-06-01'), doc('2.1', 'minor', '2026-06-10')];
    expect(resolveConsentStatus('2.0', docs).needsReacceptance).toBe(false);
  });

  it('with no documents, baseline-accepted users are current', () => {
    expect(resolveConsentStatus(BASELINE_CONSENT_VERSION, []).needsReacceptance).toBe(false);
    expect(resolveConsentStatus(BASELINE_CONSENT_VERSION, []).severity).toBeNull();
  });

  it('does NOT require re-acceptance for a null version when no major doc exists', () => {
    // Legacy / not-yet-onboarded user (last_consent_version = null) + empty table.
    // Must be false, else they get a blank modal and/or skip onboarding.
    expect(resolveConsentStatus(null, []).needsReacceptance).toBe(false);
  });

  it('DOES require re-acceptance for a null version once a major doc is published', () => {
    const docs = [doc('2.0', 'major', '2026-06-01', 'Оновили дані')];
    expect(resolveConsentStatus(null, docs).needsReacceptance).toBe(true);
  });
});

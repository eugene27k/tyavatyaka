import { loadEnv } from '../config/env';
import { getLogger } from '../lib/logger';

/**
 * Email seam for OTP delivery (E1-S3).
 *
 * DEV MODE: no email provider is wired (SendGrid/SES keys are an operator
 * concern — architecture §13.1, EU region). In development/test the code is
 * logged, never sent. In production with no provider configured we FAIL LOUD
 * rather than silently dropping the user's only way in.
 *
 * To wire real email later: implement `sendViaProvider()` (SendGrid/SES, EU) and
 * call it from `sendOtpEmail` when `NODE_ENV === 'production'`. This is the ONLY
 * function that needs to change.
 */
export async function sendOtpEmail(email: string, code: string): Promise<void> {
  const env = loadEnv();
  const log = getLogger();

  if (env.NODE_ENV === 'production') {
    // No provider yet → make the gap impossible to miss in prod.
    throw new Error('Email provider not configured (SendGrid/SES) — cannot send OTP in production');
  }

  // Dev/test: log the code so the flow is fully testable without email.
  log.info({ email, code, ttlMinutes: 10 }, '[DEV] OTP email (not actually sent)');
  await Promise.resolve();
}

import { describe, expect, it, vi } from 'vitest';
import type { ReferralSubmissionPayload } from '@shared/domain';
import { submitReferralToAppsScript } from '@shared/transport';

const payload: ReferralSubmissionPayload = {
  requestId: '1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed',
  language: 'en',
  submittedAt: '2026-12-22T00:00:00.000Z',
  website: '',
  patientFullName: 'Juan Dela Cruz',
  relativeName: 'Maria Santos',
  relationToPatient: 'Daughter',
  contactNumber: '09496836024',
  email: 'maria@example.com',
  location: 'SPMC',
  religion: 'Catholic',
  familyConsentConfirmed: true,
  dataPrivacyConsentConfirmed: true,
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const noSleep = async () => undefined;
const endpointUrl = 'https://script.google.com/macros/s/x/exec';

describe('submitReferralToAppsScript', () => {
  it('sends a CORS-simple text/plain POST that follows redirects and omits credentials', async () => {
    const fetchFn = vi.fn(async () => json(200, { ok: true, referenceCode: 'SHARE-1B9D6BCD' }));
    const result = await submitReferralToAppsScript(payload, { endpointUrl, fetchFn, sleepFn: noSleep });
    expect(result.ok).toBe(true);
    const init = fetchFn.mock.calls[0][1] as RequestInit;
    expect(init.method).toBe('POST');
    expect(init.redirect).toBe('follow');
    expect(init.credentials).toBe('omit');
    expect((init.headers as Record<string, string>)['Content-Type']).toBe('text/plain;charset=utf-8');
  });

  it('retries 5xx with the same requestId, then succeeds', async () => {
    const bodies: string[] = [];
    const fetchFn = vi.fn(async (_url: string, init: RequestInit) => {
      bodies.push(String(init.body));
      return bodies.length < 3 ? json(503, {}) : json(200, { ok: true, referenceCode: 'SHARE-1B9D6BCD' });
    });
    const result = await submitReferralToAppsScript(payload, { endpointUrl, fetchFn: fetchFn as never, sleepFn: noSleep });
    expect(result.ok).toBe(true);
    expect(new Set(bodies.map((b) => JSON.parse(b).requestId)).size).toBe(1);
  });

  it('does not retry a validation error', async () => {
    const fetchFn = vi.fn(async () => json(200, { ok: false, code: 'VALIDATION_ERROR' }));
    const result = await submitReferralToAppsScript(payload, { endpointUrl, fetchFn, sleepFn: noSleep });
    expect(result).toMatchObject({ ok: false, code: 'validation', retryable: false });
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });

  it('refuses a non-HTTPS remote endpoint', async () => {
    const fetchFn = vi.fn();
    const result = await submitReferralToAppsScript(payload, { endpointUrl: 'http://evil.example/exec', fetchFn });
    expect(result).toMatchObject({ ok: false, code: 'unconfigured_endpoint' });
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('sanitizes a hostile reference code from the server', async () => {
    const fetchFn = vi.fn(async () => json(200, { ok: true, referenceCode: '<img src=x>' }));
    const result = await submitReferralToAppsScript(payload, { endpointUrl, fetchFn, sleepFn: noSleep });
    expect(result.ok && result.referenceCode).toBe('SHARE-1B9D6BCD');
  });
});

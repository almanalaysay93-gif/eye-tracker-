import { afterEach, describe, expect, it, vi } from 'vitest';
import { DRAFT_TTL_MS, readReferralDraft } from '../../src/features/referral/hooks/useReferralDraft';

const KEY = 'share_eye_draft_v1';

function store(savedAt: string) {
  localStorage.setItem(
    KEY,
    JSON.stringify({
      version: 1,
      savedAt,
      values: { patientFullName: 'Test Patient', location: '', religion: '', relativeName: '', relationToPatient: '', contactNumber: '', email: '', familyConsentConfirmed: false, dataPrivacyConsentConfirmed: false },
    }),
  );
}

describe('SEC-3.6 draft TTL', () => {
  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it('loads a 1 hour old draft', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-22T12:00:00Z'));
    store(new Date(Date.now() - 60 * 60 * 1000).toISOString());
    expect(readReferralDraft()?.patientFullName).toBe('Test Patient');
    expect(localStorage.getItem(KEY)).not.toBeNull();
  });

  it('purges a 25 hour old draft', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-22T12:00:00Z'));
    store(new Date(Date.now() - DRAFT_TTL_MS - 60 * 60 * 1000).toISOString());
    expect(readReferralDraft()).toBeNull();
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it('purges a draft with no saved time', () => {
    store('not a date');
    expect(readReferralDraft()).toBeNull();
    expect(localStorage.getItem(KEY)).toBeNull();
  });
});

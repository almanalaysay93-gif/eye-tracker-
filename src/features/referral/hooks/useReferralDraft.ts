import { useCallback, useEffect, useRef, useState } from 'react';
import { APP_CONFIG } from '@shared/config';
import {
  DEFAULT_REFERRAL_FORM_VALUES,
  type ReferralDraftRecord,
  type ReferralFormValues,
} from '@shared/domain';

const DRAFT_DEBOUNCE_MS = 350;
/** SEC-3.6: drafts hold patient details, often on shared hospital PCs, so they expire after 24 h. */
export const DRAFT_TTL_MS = 24 * 60 * 60 * 1000;

type DraftValues = ReferralDraftRecord['values'];

function getStorage(): Storage | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    return window.localStorage;
  } catch {
    return null;
  }
}

function toDraftValues(values: ReferralFormValues): DraftValues {
  const { website: _honeypot, ...rest } = values;
  return rest;
}

function isEmptyDraft(values: DraftValues): boolean {
  return (
    !values.patientFullName.trim() &&
    !values.location.trim() &&
    !values.religion.trim() &&
    !values.relativeName.trim() &&
    !values.relationToPatient.trim() &&
    !values.contactNumber.trim() &&
    !values.email.trim() &&
    !values.familyConsentConfirmed &&
    !values.dataPrivacyConsentConfirmed
  );
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value.slice(0, 400) : '';
}

/**
 * Reads and validates the stored draft. Returns null for absent, corrupt, or empty drafts.
 */
export function readReferralDraft(): ReferralFormValues | null {
  const storage = getStorage();
  if (!storage) {
    return null;
  }
  try {
    const raw = storage.getItem(APP_CONFIG.draftStorageKey);
    if (!raw) {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return null;
    }
    const record = parsed as Partial<ReferralDraftRecord>;
    if (record.version !== 1 || !record.values || typeof record.values !== 'object') {
      return null;
    }
    const savedAt = typeof record.savedAt === 'string' ? Date.parse(record.savedAt) : Number.NaN;
    if (!Number.isFinite(savedAt) || Date.now() - savedAt > DRAFT_TTL_MS) {
      storage.removeItem(APP_CONFIG.draftStorageKey);
      return null;
    }
    const v = record.values as Record<string, unknown>;
    const values: DraftValues = {
      patientFullName: asString(v.patientFullName),
      location: asString(v.location),
      religion: asString(v.religion),
      relativeName: asString(v.relativeName),
      relationToPatient: asString(v.relationToPatient),
      contactNumber: asString(v.contactNumber),
      email: asString(v.email),
      familyConsentConfirmed: v.familyConsentConfirmed === true,
      dataPrivacyConsentConfirmed: v.dataPrivacyConsentConfirmed === true,
    };
    if (isEmptyDraft(values)) {
      return null;
    }
    return { ...DEFAULT_REFERRAL_FORM_VALUES, ...values, website: '' };
  } catch {
    return null;
  }
}

export interface ReferralDraftHandle {
  /** Values restored on mount, or null when no draft existed. */
  readonly restoredValues: ReferralFormValues | null;
  readonly lastSavedAt: string | null;
  readonly storageAvailable: boolean;
  scheduleSave(values: ReferralFormValues): void;
  clearDraft(): void;
}

/**
 * Local device draft for the /refer form (`share_eye_draft_v1`).
 * Debounced writes, honeypot excluded, purged on submit/queue success or Clear Draft.
 */
export function useReferralDraft(): ReferralDraftHandle {
  const [restoredValues] = useState<ReferralFormValues | null>(() => readReferralDraft());
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [storageAvailable] = useState<boolean>(() => getStorage() !== null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelPending = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const scheduleSave = useCallback(
    (values: ReferralFormValues) => {
      cancelPending();
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        const storage = getStorage();
        if (!storage) {
          return;
        }
        const draftValues = toDraftValues(values);
        try {
          if (isEmptyDraft(draftValues)) {
            storage.removeItem(APP_CONFIG.draftStorageKey);
            setLastSavedAt(null);
            return;
          }
          const record: ReferralDraftRecord = {
            version: 1,
            savedAt: new Date().toISOString(),
            values: draftValues,
          };
          storage.setItem(APP_CONFIG.draftStorageKey, JSON.stringify(record));
          setLastSavedAt(record.savedAt);
        } catch {
          // Quota or private mode: draft is optional, form keeps working.
        }
      }, DRAFT_DEBOUNCE_MS);
    },
    [cancelPending],
  );

  const clearDraft = useCallback(() => {
    cancelPending();
    try {
      getStorage()?.removeItem(APP_CONFIG.draftStorageKey);
    } catch {
      // Ignore storage errors.
    }
    setLastSavedAt(null);
  }, [cancelPending]);

  useEffect(() => cancelPending, [cancelPending]);

  return { restoredValues, lastSavedAt, storageAvailable, scheduleSave, clearDraft };
}

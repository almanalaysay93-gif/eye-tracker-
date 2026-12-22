import { describe, expect, it } from 'vitest';
import { scrubEvent, scrubString } from './piiScrubber';

describe('piiScrubber', () => {
  it('redacts referral field keys at any depth', () => {
    const event = { extra: { form: { patientFullName: 'Juan', email: 'm@x.com', religion: 'Catholic', ok: 1 } } };
    const out = scrubEvent(event);
    expect(JSON.stringify(out)).not.toMatch(/Juan|m@x\.com|Catholic/);
    expect(out.extra.form.ok).toBe(1);
  });

  it('redacts emails and phone numbers inside free text', () => {
    const s = scrubString('Contact maria@example.com or +63 949 683 6024 / 0949-683-6024');
    expect(s).not.toMatch(/maria|6024/);
  });

  it('keeps short numbers such as status codes and counts', () => {
    expect(scrubString('HTTP 503 after 3 attempts')).toBe('HTTP 503 after 3 attempts');
  });

  it('strips URL query strings and fragments', () => {
    expect(scrubString('https://site.test/refer?name=Juan#x')).toBe('https://site.test/refer');
  });

  it('redacts request bodies', () => {
    const out = scrubEvent({ request: { url: 'https://a.test/exec?x=1', data: '{"email":"a@b.cd"}' } });
    expect(out.request.data).toBe('[redacted]');
    expect(out.request.url).toBe('https://a.test/exec');
  });
});

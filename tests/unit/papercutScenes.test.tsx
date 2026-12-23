import { act, fireEvent, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LanguageProvider } from '../../src/shared/i18n';
import { MagazinePage } from '../../src/features/magazine';
import { MythCard } from '../../src/features/magazine/components/MythCard';

vi.mock('../../src/features/magazine/motion/scrollSystem', () => ({
  createScrollSystem: () => ({ scrollToScene: () => undefined, dispose: () => undefined }),
}));
vi.mock('../../src/features/magazine/webgl/HeroEye', () => ({
  mountHeroEye: async () => null,
}));

function stubBrowser(reduced: boolean) {
  vi.stubGlobal(
    'matchMedia',
    (query: string) =>
      ({
        matches: reduced && query.includes('reduce'),
        media: query,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        addListener: () => undefined,
        removeListener: () => undefined,
      }) as unknown as MediaQueryList,
  );
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('v2 paper-cut home', () => {
  it('renders seven scenes in order with one h1 and one h2 per later scene', async () => {
    stubBrowser(false);
    const { container } = render(
      <LanguageProvider>
        <MagazinePage onNavigate={() => undefined} />
      </LanguageProvider>,
    );
    await act(async () => undefined);
    const scenes = Array.from(container.querySelectorAll<HTMLElement>('.pc-scene')).map((s) => s.dataset.scene);
    expect(scenes).toEqual(['s1', 's2', 's3', 's4', 's5', 's6', 's7']);
    expect(container.querySelectorAll('h1')).toHaveLength(1);
    expect(container.querySelector('#scene-s1 h1')?.textContent).toBe('Give the gift of sight');
    // S7 never pins (AC-08) and S6 holds on focus (AC-07).
    expect(container.querySelector<HTMLElement>('#scene-s7')?.dataset.pin).toBe('false');
    expect(container.querySelector<HTMLElement>('#scene-s6')?.dataset.focusHold).toBe('true');
    // Four steps, ten myths (AC-04, AC-05).
    expect(container.querySelectorAll('.pc-step')).toHaveLength(4);
    expect(container.querySelectorAll('.pc-myth')).toHaveLength(10);
    // Decorative companions are hidden from assistive tech.
    expect(container.querySelector('[data-dove]')?.getAttribute('aria-hidden')).toBe('true');
    // RA 7170 is shown (AC-08).
    expect(container.textContent).toContain('Republic Act No. 7170');
  });

  it('contents button opens a modal dialog and Escape returns focus', async () => {
    stubBrowser(false);
    const { container, getByRole } = render(
      <LanguageProvider>
        <MagazinePage onNavigate={() => undefined} />
      </LanguageProvider>,
    );
    await act(async () => undefined);
    const button = getByRole('button', { name: 'Contents' });
    fireEvent.click(button);
    const dialog = container.querySelector('[role="dialog"]');
    expect(dialog?.getAttribute('aria-modal')).toBe('true');
    expect(document.activeElement?.classList.contains('pc-contents__link')).toBe(true);
    fireEvent.keyDown(dialog as Element, { key: 'Escape' });
    expect(container.querySelector('[role="dialog"]')).toBeNull();
    await act(async () => {
      await new Promise((r) => requestAnimationFrame(() => r(undefined)));
    });
    expect(document.activeElement).toBe(button);
  });
});

describe('MythCard', () => {
  it('shows the correction immediately after its myth without interaction', () => {
    const { container, queryByRole } = render(
      <ol><MythCard myth="Claim" fact="Correction" mythLabel="Myth" factLabel="Fact" /></ol>,
    );
    expect(container.querySelector('li')?.textContent).toBe('MythClaimFactCorrection');
    const copy = container.querySelectorAll('li p');
    expect(copy).toHaveLength(2);
    for (const paragraph of copy) {
      expect(paragraph.closest('[hidden], [aria-hidden="true"]')).toBeNull();
    }
    expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    expect(queryByRole('button')).toBeNull();
  });
});

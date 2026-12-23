import { useEffect, useId, useRef, useState, type MouseEvent } from 'react';
import { withBase } from '../config/basePath';
import { useTranslation } from '../i18n';
import { Icon } from './Icon';
import { Seal } from './Seal';
import { installGlassMotion } from './motion/buttonMotion';

export interface TopBarProps {
  readonly currentPath: string;
  readonly onNavigate?: (path: string) => void;
}

/** SEC-MAST-1: the paper masthead on every route: SPMC seal, SHARE seal, then the title. */
export function TopBar({ currentPath, onNavigate }: TopBarProps) {
  const { language, toggleLanguage, t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    installGlassMotion();
  }, []);
  const sheetId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const onRefer = currentPath === '/refer';

  function handleInternalLink(event: MouseEvent<HTMLAnchorElement>, path: string) {
    setMenuOpen(false);
    if (
      !onNavigate ||
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    event.preventDefault();
    onNavigate(path);
  }

  // CMP-MODAL: focus first item, trap focus, Escape closes, focus returns to the trigger.
  useEffect(() => {
    if (!menuOpen) {
      return;
    }
    const sheet = sheetRef.current;
    const focusables = () =>
      Array.from(sheet?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? []);
    focusables()[0]?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMenuOpen(false);
        return;
      }
      if (event.key !== 'Tab') {
        return;
      }
      const items = focusables();
      if (items.length === 0) {
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      triggerRef.current?.focus();
    };
  }, [menuOpen]);

  const langToggle = (
    <button
      type="button"
      className="share-lang-toggle"
      aria-pressed={language === 'fil'}
      onClick={toggleLanguage}
    >
      <span className={language === 'en' ? 'share-lang-toggle__item share-lang-toggle__item--active' : 'share-lang-toggle__item'}>
        {t('topbar.langEn')}
      </span>
      <span className="share-lang-toggle__sep" aria-hidden="true">
        |
      </span>
      <span className={language === 'fil' ? 'share-lang-toggle__item share-lang-toggle__item--active' : 'share-lang-toggle__item'}>
        {t('topbar.langFil')}
      </span>
      <span className="sr-only">{` ${t('topbar.langToggleLabel')}`}</span>
    </button>
  );

  const refer = onRefer ? null : (
    <a href={withBase('/refer')} className="share-topbar__refer" onClick={(e) => handleInternalLink(e, '/refer')}>
      {t('topbar.referNow')}
    </a>
  );

  return (
    <header className="share-topbar">
      <div className="share-topbar__inner">
        <a
          href={withBase('/')}
          className="share-topbar__brand"
          aria-label={t('topbar.brandAriaLabel')}
          onClick={(e) => handleInternalLink(e, '/')}
        >
          <Seal name="doh" size="masthead" alt="" />
          <Seal name="philnos" size="masthead" alt="" />
          <Seal name="spmc" size="masthead" alt="" />
          <Seal name="share" size="masthead" alt="" />
          <span className="share-topbar__nameplate" aria-hidden="true">
            <span className="share-topbar__wordmark">{t('masthead.brandTitle').split(' ')[0]}</span>{' '}
            <span>{t('masthead.brandTitle').split(' ').slice(1).join(' ')}</span>
          </span>
        </a>


        <nav className="share-topbar__actions" aria-label={t('a11y.mainNavLabel')}>
          {langToggle}
          {refer}
        </nav>

        <button
          ref={triggerRef}
          type="button"
          className="share-topbar__menu-trigger"
          aria-expanded={menuOpen}
          aria-controls={sheetId}
          aria-label={menuOpen ? t('masthead.menuClose') : t('masthead.menuOpen')}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <Icon name={menuOpen ? 'close' : 'menu'} size="md" />
        </button>
      </div>

      {menuOpen ? (
        <>
          <div className="share-topbar__backdrop" aria-hidden="true" onClick={() => setMenuOpen(false)} />
          <div
            ref={sheetRef}
            id={sheetId}
            className="share-topbar__sheet"
            role="dialog"
            aria-modal="true"
            aria-label={t('a11y.mainNavLabel')}
          >
            <nav className="share-topbar__sheet-list" aria-label={t('a11y.mainNavLabel')}>
              {refer}
                  {langToggle}
              <button type="button" className="share-topbar__sheet-close" onClick={() => setMenuOpen(false)}>
                <Icon name="close" size="sm" />
                <span>{t('masthead.menuClose')}</span>
              </button>
            </nav>
          </div>
        </>
      ) : null}
    </header>
  );
}

import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentType,
  type ErrorInfo,
  type MouseEvent,
  type ReactNode,
} from 'react';
import {
  stripBase,
  withBase,
  useTelemetryPort,
  type ConfirmationState,
  type TelemetryPort,
} from '@shared/config';
import { useTranslation } from '@shared/i18n';
import { Icon } from '@shared/ui';
import { AppShell } from './AppShell';
import { createRouteTransition, focusRouteTarget } from './transitionManager';

type MagazineModuleProps = {
  readonly onNavigate: (path: string) => void;
  readonly restoreScroll?: boolean;
};

type ConfirmationModuleProps = {
  readonly confirmationState?: ConfirmationState | null;
  readonly onNavigate: (path: string) => void;
};

type ReferralModuleProps = {
  readonly onNavigate: (path: string, state?: unknown) => void;
};

type ReferralModule = {
  readonly default?: ComponentType<ReferralModuleProps>;
  readonly ReferralPage?: ComponentType<ReferralModuleProps>;
};

const LazyMagazinePage = lazy<ComponentType<MagazineModuleProps>>(() =>
  import('@features/magazine').then((mod) => ({
    default: mod.MagazinePage ?? mod.default,
  })),
);

const LazyPrivacyPage = lazy(() =>
  import('@features/legal').then((mod) => ({ default: mod.PrivacyPage })),
);

const LazyConfirmationPage = lazy<ComponentType<ConfirmationModuleProps>>(() =>
  import('@features/confirmation').then((mod) => ({
    default: mod.ConfirmationPage ?? mod.default,
  })),
);

const referralModules = import.meta.glob<ReferralModule>('../features/referral/index.ts');
const loadReferralModule = referralModules['../features/referral/index.ts'];

function ReferralPendingPlaceholder({ onNavigate }: ReferralModuleProps) {
  const { t } = useTranslation();

  function handleBack(event: MouseEvent<HTMLAnchorElement>) {
    if (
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
    onNavigate('/');
  }

  return (
    <main id="main-content" className="share-route-status-main">
      <div className="share-route-status-sheet">
        <p className="share-route-status__eyebrow">{t('refer.eyebrow')}</p>
        <h1>{t('refer.pendingModuleTitle')}</h1>
        <p className="share-route-status__body">{t('refer.pendingModuleBody')}</p>
        <div className="share-route-status__actions">
          <a href={withBase('/')} className="share-route-status__link" onClick={handleBack}>
            <Icon name="arrow_back" size="sm" />
            <span>{t('refer.backHome')}</span>
          </a>
        </div>
      </div>
    </main>
  );
}

const LazyReferralPage = loadReferralModule
  ? lazy<ComponentType<ReferralModuleProps>>(async () => {
      const mod = await loadReferralModule();
      const Comp = mod.ReferralPage ?? mod.default ?? ReferralPendingPlaceholder;
      return { default: Comp };
    })
  : ReferralPendingPlaceholder;

interface ErrorBoundaryProps {
  readonly telemetry: TelemetryPort;
  readonly children: ReactNode;
}

interface ErrorBoundaryState {
  readonly hasError: boolean;
}

class RouteErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, _info: ErrorInfo): void {
    this.props.telemetry.captureError(error, { boundary: 'route' });
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return <RouteErrorFallback />;
    }
    return this.props.children;
  }
}

function RouteErrorFallback() {
  const { t } = useTranslation();

  return (
    <main id="main-content" className="share-route-status-main">
      <div className="share-route-status-sheet" role="alert">
        <h1>{t('route.errorTitle')}</h1>
        <p className="share-route-status__body">{t('route.errorBody')}</p>
        <div className="share-route-status__actions">
          <button
            type="button"
            className="share-route-status__btn"
            onClick={() => window.location.reload()}
          >
            <Icon name="refresh" size="sm" />
            <span>{t('route.errorRetry')}</span>
          </button>
        </div>
      </div>
    </main>
  );
}

function RouteLoadingFallback() {
  const { t } = useTranslation();

  return (
    <main id="main-content" className="share-route-status-main">
      <div className="share-route-status-sheet" role="status" aria-live="polite">
        <p className="share-route-status__body">{t('route.loading')}</p>
      </div>
    </main>
  );
}

function NotFoundRoute({ onNavigate }: { readonly onNavigate: (path: string) => void }) {
  const { t } = useTranslation();

  function handleHome(event: MouseEvent<HTMLAnchorElement>) {
    if (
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
    onNavigate('/');
  }

  return (
    <main id="main-content" className="share-route-status-main">
      <div className="share-route-status-sheet">
        <h1>{t('route.notFoundTitle')}</h1>
        <p className="share-route-status__body">{t('route.notFoundBody')}</p>
        <div className="share-route-status__actions">
          <a href={withBase('/')} className="share-route-status__btn" onClick={handleHome}>
            <Icon name="home" size="sm" />
            <span>{t('route.notFoundHome')}</span>
          </a>
        </div>
      </div>
    </main>
  );
}

function normalizePath(rawPath: string): string {
  const withoutHash = rawPath.split('#')[0] ?? '/';
  const withoutQuery = withoutHash.split('?')[0] ?? '/';
  if (withoutQuery.length > 1 && withoutQuery.endsWith('/')) {
    return withoutQuery.slice(0, -1);
  }
  return withoutQuery || '/';
}

export function AppRouter() {
  const telemetry = useTelemetryPort();
  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== 'undefined' ? normalizePath(stripBase(window.location.pathname)) : '/',
  );
  const [confirmationState, setConfirmationState] = useState<ConfirmationState | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [fromHistory, setFromHistory] = useState(false);
  const transitionRef = useRef(createRouteTransition());
  const firstRender = useRef(true);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const handlePopState = () => {
      const next = normalizePath(stripBase(window.location.pathname));
      transitionRef.current.run(
        () => {
          setLeaving(false);
          setFromHistory(true);
          setCurrentPath(next);
        },
        () => setLeaving(true),
      );
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const navigate = useCallback((path: string, state?: unknown) => {
    const normalized = normalizePath(path);
    if (state && typeof state === 'object' && 'status' in state && 'referenceCode' in state) {
      setConfirmationState(state as ConfirmationState);
    } else if (normalized !== '/thank-you') {
      setConfirmationState(null);
    }

    if (typeof window !== 'undefined' && normalizePath(stripBase(window.location.pathname)) !== normalized) {
      window.history.pushState(null, '', withBase(normalized));
      // PT-1 to PT-3: fade the current page out, then swap the route.
      transitionRef.current.run(
        () => {
          setLeaving(false);
          setFromHistory(false);
          setCurrentPath(normalized);
        },
        () => setLeaving(true),
      );
      return;
    }
    setCurrentPath(normalized);
  }, []);

  useEffect(() => () => transitionRef.current.cancel(), []);

  useLayoutEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return undefined;
    }
    // Runs after the old page unmounted, so the home page saved its scroll position first.
    if (!fromHistory) window.scrollTo({ top: 0, behavior: 'auto' });
    return focusRouteTarget(currentPath);
    // fromHistory is read for the same navigation that changed currentPath.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPath]);

  useEffect(() => {
    if (currentPath !== '/refer') {
      return;
    }
    // Warm the confirmation chunk so an offline submit can still render /thank-you.
    const id = window.setTimeout(() => {
      void import('@features/confirmation').catch(() => undefined);
    }, 1500);
    return () => window.clearTimeout(id);
  }, [currentPath]);

  let routeElement: ReactNode;
  if (currentPath === '/') {
    routeElement = <LazyMagazinePage onNavigate={navigate} restoreScroll={fromHistory} />;
  } else if (currentPath === '/refer') {
    routeElement = <LazyReferralPage onNavigate={navigate} />;
  } else if (currentPath === '/privacy') {
    routeElement = <LazyPrivacyPage onNavigate={navigate} />;
  } else if (currentPath === '/thank-you') {
    routeElement = (
      <LazyConfirmationPage confirmationState={confirmationState} onNavigate={navigate} />
    );
  } else {
    routeElement = <NotFoundRoute onNavigate={navigate} />;
  }

  return (
    <AppShell currentPath={currentPath} onNavigate={navigate}>
      <RouteErrorBoundary telemetry={telemetry}>
        <div key={currentPath} className="share-route" data-leaving={leaving ? 'true' : undefined}>
          <Suspense fallback={<RouteLoadingFallback />}>{routeElement}</Suspense>
        </div>
      </RouteErrorBoundary>
    </AppShell>
  );
}

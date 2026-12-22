import type { ReactNode } from 'react';
import { OfflineBanner, SkipLink, TopBar } from '@shared/ui';

export interface AppShellProps {
  readonly currentPath: string;
  readonly onNavigate: (path: string) => void;
  readonly children: ReactNode;
}

export function AppShell({ currentPath, onNavigate, children }: AppShellProps) {
  return (
    <div className="share-app-shell">
      <SkipLink targetId="main-content" />
      <TopBar currentPath={currentPath} onNavigate={onNavigate} />
      <OfflineBanner />
      {children}
    </div>
  );
}

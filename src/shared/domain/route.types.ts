import type { ConfirmationState } from '@shared/config';

export type AppRoutePath = '/' | '/refer' | '/thank-you';

export type RouteNavigateFn = (path: string, state?: unknown) => void;

export type RouteConfirmationState = ConfirmationState;

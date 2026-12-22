import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

const pkg = JSON.parse(
  readFileSync(new URL('./package.json', import.meta.url), 'utf8'),
) as { version: string };

function resolveSentryOrigin(dsn?: string): string | null {
  if (!dsn) {
    return null;
  }
  try {
    return new URL(dsn).origin;
  } catch {
    return null;
  }
}

function buildCspHeader(options: { includeLocalMock: boolean; sentryOrigin: string | null }): string {
  const connectSources = [
    "'self'",
    ...(options.includeLocalMock ? ['http://127.0.0.1:*'] : []),
    'https://script.google.com',
    'https://script.googleusercontent.com',
    ...(options.sentryOrigin ? [options.sentryOrigin] : []),
  ];

  return [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data:",
    `connect-src ${connectSources.join(' ')}`,
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
}

/**
 * Strict production CSP header template (excludes http://127.0.0.1:*):
 * default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self' https://script.google.com https://script.googleusercontent.com; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'
 */
export const PRODUCTION_CSP_TEMPLATE = buildCspHeader({
  includeLocalMock: false,
  sentryOrigin: null,
});

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', 'VITE_');
  const sentryOrigin = resolveSentryOrigin(env.VITE_SENTRY_DSN);
  const localQaCsp = buildCspHeader({
    includeLocalMock: true,
    sentryOrigin,
  });

  const securityHeaders = {
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'X-Frame-Options': 'DENY',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Content-Security-Policy': localQaCsp,
  };

  return {
    base: process.env.BASE_PATH ?? '/',
    plugins: [react()],
    define: {
      __APP_VERSION__: JSON.stringify(pkg.version),
    },
    resolve: {
      alias: {
        '@app': fileURLToPath(new URL('./src/app', import.meta.url)),
        '@features': fileURLToPath(new URL('./src/features', import.meta.url)),
        '@shared': fileURLToPath(new URL('./src/shared', import.meta.url)),
        '@styles': fileURLToPath(new URL('./src/styles', import.meta.url)),
      },
    },
    server: {
      headers: securityHeaders,
    },
    preview: {
      headers: securityHeaders,
    },
    build: {
      sourcemap: 'hidden',
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('/node_modules/three/') || id.includes('\\node_modules\\three\\')) {
              return 'three';
            }
            return undefined;
          },
        },
      },
    },
    test: {
      environment: 'jsdom',
      globals: true,
    },
  };
});

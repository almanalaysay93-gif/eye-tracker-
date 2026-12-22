/** Deploy subpath, for example "/eye-tracker-/" on GitHub Pages. Always ends with "/". */
export const BASE_PATH: string = import.meta.env.BASE_URL;

/** App route ("/refer") to the real URL path ("/eye-tracker-/refer"). */
export function withBase(route: string): string {
  return BASE_PATH.replace(/\/$/, '') + (route.startsWith('/') ? route : `/${route}`);
}

/** Real URL path to the app route. Paths outside the base map to "/". */
export function stripBase(pathname: string): string {
  const base = BASE_PATH.replace(/\/$/, '');
  if (!base) return pathname || '/';
  if (pathname === base) return '/';
  return pathname.startsWith(`${base}/`) ? pathname.slice(base.length) : pathname;
}

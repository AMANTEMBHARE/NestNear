import { getEnv } from '../config/env.js';

export const REFRESH_COOKIE = 'refreshToken';
export const CSRF_COOKIE = 'csrfToken';

export function cookieOptions() {
  const env = getEnv();
  return {
    httpOnly: true,
    secure: Boolean(env.COOKIE_SECURE) || env.NODE_ENV === 'production',
    sameSite: env.COOKIE_SAMESITE,
    path: '/api/v1/auth',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

export function csrfCookieOptions() {
  const env = getEnv();
  return {
    httpOnly: false,
    secure: Boolean(env.COOKIE_SECURE) || env.NODE_ENV === 'production',
    sameSite: env.COOKIE_SAMESITE,
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

export function setAuthCookies(res, refreshToken, csrfToken) {
  res.cookie(REFRESH_COOKIE, refreshToken, cookieOptions());
  res.cookie(CSRF_COOKIE, csrfToken, csrfCookieOptions());
}

export function clearAuthCookies(res) {
  const env = getEnv();
  const base = {
    secure: Boolean(env.COOKIE_SECURE) || env.NODE_ENV === 'production',
    sameSite: env.COOKIE_SAMESITE,
  };
  res.clearCookie(REFRESH_COOKIE, { ...base, httpOnly: true, path: '/api/v1/auth' });
  res.clearCookie(CSRF_COOKIE, { ...base, httpOnly: false, path: '/' });
}

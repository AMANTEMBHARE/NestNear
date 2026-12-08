import bcrypt from 'bcrypt';
import * as authService from '../services/authService.js';
import { created, success } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { REFRESH_COOKIE, clearAuthCookies, setAuthCookies } from '../utils/cookies.js';
import { sanitizeUser } from '../utils/sanitizeUser.js';
import { BadRequestError } from '../utils/AppError.js';
import { User } from '../models/User.js';

function clientIp(req) {
  return req.ip || req.headers['x-forwarded-for'] || '';
}

export const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);
  setAuthCookies(res, result.refreshToken, result.csrfToken);
  return created(res, {
    message: 'Account created',
    data: { user: result.user, accessToken: result.accessToken, csrfToken: result.csrfToken },
  });
});

export const login = asyncHandler(async (req, res) => {
  const result = await authService.login({
    ...req.body,
    userAgent: req.get('user-agent'),
    ip: clientIp(req),
  });
  setAuthCookies(res, result.refreshToken, result.csrfToken);
  return success(res, {
    message: 'Logged in',
    data: { user: result.user, accessToken: result.accessToken, csrfToken: result.csrfToken },
  });
});

export const refresh = asyncHandler(async (req, res) => {
  const result = await authService.rotateRefreshToken(req.cookies[REFRESH_COOKIE], {
    userAgent: req.get('user-agent'),
    ip: clientIp(req),
  });
  setAuthCookies(res, result.refreshToken, result.csrfToken);
  return success(res, {
    message: 'Token refreshed',
    data: { user: result.user, accessToken: result.accessToken, csrfToken: result.csrfToken },
  });
});

export const logout = asyncHandler(async (req, res) => {
  await authService.logout(req.cookies[REFRESH_COOKIE]);
  clearAuthCookies(res);
  return success(res, { message: 'Logged out', data: null });
});

export const me = asyncHandler(async (req, res) => {
  return success(res, { data: sanitizeUser(req.user) });
});

export const updateMe = asyncHandler(async (req, res) => {
  Object.assign(req.user, req.body);
  await req.user.save();
  return success(res, { message: 'Profile updated', data: sanitizeUser(req.user) });
});

export const changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+passwordHash');
  const ok = await bcrypt.compare(req.body.currentPassword, user.passwordHash);
  if (!ok) throw new BadRequestError('Current password is incorrect');
  user.passwordHash = await bcrypt.hash(req.body.newPassword, 12);
  await user.save();
  await authService.logoutAll(user._id);
  clearAuthCookies(res);
  return success(res, { message: 'Password changed. Please log in again.', data: null });
});

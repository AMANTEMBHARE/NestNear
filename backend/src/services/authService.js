import bcrypt from 'bcrypt';
import { ROLES } from '../config/constants.js';
import { RefreshToken } from '../models/RefreshToken.js';
import { User } from '../models/User.js';
import { ConflictError, ForbiddenError, UnauthorizedError } from '../utils/AppError.js';
import { normalizeEmail } from '../utils/normalize.js';
import { sanitizeUser } from '../utils/sanitizeUser.js';
import {
  generateCsrfToken,
  generateRefreshTokenValue,
  hashToken,
  refreshExpiryDate,
  signAccessToken,
} from '../utils/tokens.js';
import { notifyUser } from './notificationService.js';

const SALT_ROUNDS = 12;

export async function register({ name, email, password, role, phone, city, gender }) {
  const normalized = normalizeEmail(email);
  if (role === ROLES.ADMIN) {
    throw new ForbiddenError('Admin accounts cannot be created via public registration');
  }
  const existing = await User.findOne({ email: normalized });
  if (existing) throw new ConflictError('An account with this email already exists');

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await User.create({
    name,
    email: normalized,
    passwordHash,
    role: role === ROLES.PROVIDER ? ROLES.PROVIDER : ROLES.STUDENT,
    phone,
    city,
    gender,
    providerVerificationStatus: role === ROLES.PROVIDER ? 'pending' : 'unverified',
  });

  await notifyUser({
    userId: user._id,
    title: 'Welcome to NestNear',
    body:
      user.role === ROLES.PROVIDER
        ? 'Your provider account is pending verification. You can still create listings.'
        : 'Start exploring student-friendly stays near your campus.',
    type: 'account',
  });

  return issueSession(user);
}

export async function login({ email, password, userAgent, ip }) {
  const normalized = normalizeEmail(email);
  const user = await User.findOne({ email: normalized }).select('+passwordHash');
  if (!user) throw new UnauthorizedError('Invalid email or password');
  if (!user.isActive) throw new ForbiddenError('This account has been deactivated');
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) throw new UnauthorizedError('Invalid email or password');
  return issueSession(user, { userAgent, ip });
}

export async function issueSession(user, meta = {}) {
  const accessToken = signAccessToken(user);
  const refreshToken = generateRefreshTokenValue();
  const csrfToken = generateCsrfToken();
  await RefreshToken.create({
    user: user._id,
    tokenHash: hashToken(refreshToken),
    expiresAt: refreshExpiryDate(),
    userAgent: meta.userAgent || '',
    ip: meta.ip || '',
  });
  return { user: sanitizeUser(user), accessToken, refreshToken, csrfToken };
}

export async function rotateRefreshToken(rawToken, meta = {}) {
  if (!rawToken) throw new UnauthorizedError('Refresh token missing');
  const tokenHash = hashToken(rawToken);
  const stored = await RefreshToken.findOne({ tokenHash });
  if (!stored) throw new UnauthorizedError('Invalid refresh token');
  if (stored.revokedAt) {
    await RefreshToken.updateMany({ user: stored.user, revokedAt: null }, { $set: { revokedAt: new Date() } });
    throw new UnauthorizedError('Refresh token reuse detected. Please log in again.');
  }
  if (stored.expiresAt.getTime() < Date.now()) {
    throw new UnauthorizedError('Refresh token expired');
  }

  const user = await User.findById(stored.user);
  if (!user || !user.isActive) throw new UnauthorizedError('Account is not available');

  const nextRaw = generateRefreshTokenValue();
  const nextHash = hashToken(nextRaw);
  stored.revokedAt = new Date();
  stored.replacedByHash = nextHash;
  await stored.save();

  await RefreshToken.create({
    user: user._id,
    tokenHash: nextHash,
    expiresAt: refreshExpiryDate(),
    userAgent: meta.userAgent || '',
    ip: meta.ip || '',
  });

  return {
    user: sanitizeUser(user),
    accessToken: signAccessToken(user),
    refreshToken: nextRaw,
    csrfToken: generateCsrfToken(),
  };
}

export async function logout(rawToken) {
  if (!rawToken) return;
  const tokenHash = hashToken(rawToken);
  await RefreshToken.updateOne(
    { tokenHash, revokedAt: null },
    { $set: { revokedAt: new Date() } }
  );
}

export async function logoutAll(userId) {
  await RefreshToken.updateMany({ user: userId, revokedAt: null }, { $set: { revokedAt: new Date() } });
}

export async function createAdminAccount({ name, email, password }) {
  const normalized = normalizeEmail(email);
  const existing = await User.findOne({ email: normalized });
  if (existing) {
    if (existing.role === ROLES.ADMIN) return existing;
    throw new ConflictError('A non-admin user already exists with this email');
  }
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  return User.create({
    name,
    email: normalized,
    passwordHash,
    role: ROLES.ADMIN,
    isActive: true,
  });
}

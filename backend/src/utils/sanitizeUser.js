export function sanitizeUser(user) {
  if (!user) return null;
  const obj = typeof user.toObject === 'function' ? user.toObject() : { ...user };
  delete obj.passwordHash;
  delete obj.__v;
  return obj;
}

export function publicProvider(user) {
  if (!user) return null;
  return {
    id: user._id,
    name: user.name,
    providerVerificationStatus: user.providerVerificationStatus,
    createdAt: user.createdAt,
  };
}

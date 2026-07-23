/**
 * Authentication is intentionally not active yet.
 *
 * The previous scaffold imported NextAuth and Prisma without installing or
 * configuring either dependency. Keep tier definitions here until a complete
 * auth flow (provider, database adapter, routes, and UI) is implemented.
 */
export const AUTH_ENABLED = false;

export type UserTier = 'free' | 'pro' | 'enterprise';

export const TIER_LIMITS: Record<UserTier, number> = {
  free: 10,
  pro: 200,
  enterprise: 5_000,
};

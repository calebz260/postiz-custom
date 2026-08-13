// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type DemoUserShape = Record<string, any>;

/**
 * Hardcoded fallback user used in demo mode when the backend is not running
 * and the SWR /user/self call fails. Matches the shape returned by the
 * mock handler in handlers.ts and consumed by ContextWrapper.
 */
export const DEMO_USER: DemoUserShape = {
  id: 'demo-user-123',
  name: 'Demo User',
  email: 'demo@kwiksocial.com',
  provider: 'LOCAL',
  providerId: null,
  profilePicture: null,
  isSuperAdmin: false,
  createdAt: new Date('2024-01-15T08:00:00.000Z'),
  updatedAt: new Date('2024-06-20T12:00:00.000Z'),
  activated: true,
  orgId: 'demo-org-456',
  totalChannels: 10000,
  tier: 'ULTIMATE',
  role: 'ADMIN',
  isLifetime: false,
  admin: false,
  impersonate: false,
  isTrailing: false,
  allowTrial: true,
  streakSince: null,
  publicApi: 'demo-api-key-abc123',
};

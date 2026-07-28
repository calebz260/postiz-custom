export interface MockHandler {
  method: string;
  path: string;
  handler: (
    url: string,
    body?: any
  ) => {
    status: number;
    body: any;
    headers?: Record<string, string>;
  };
}

export const mockHandlers: MockHandler[] = [
  // ─── Auth ───────────────────────────────────────────────────────
  {
    method: 'POST',
    path: '/auth/login',
    handler: (_, body) => ({
      status: 200,
      body: { login: true },
      headers: {
        'Content-Type': 'application/json',
        auth: 'eyJhbGciOiJIUzI1NiJ9.eyJpZCI6ImRlbW8tdXNlci0xMjMifQ.demo-jwt-token-for-demo-mode',
        reload: 'true',
      },
    }),
  },
  {
    method: 'POST',
    path: '/auth/logout',
    handler: () => ({
      status: 200,
      body: { success: true },
      headers: {
        'Content-Type': 'application/json',
        logout: 'true',
      },
    }),
  },
  {
    method: 'POST',
    path: '/auth/register',
    handler: (_, body) => {
      // If user registered without email service, return onboarding
      const hasEmailService = false; // Assume no email service for demo
      if (body?.provider === 'LOCAL' && hasEmailService) {
        return {
          status: 200,
          body: { activate: true },
          headers: { 'Content-Type': 'application/json', activate: 'true' },
        };
      }
      return {
        status: 200,
        body: { register: true },
        headers: {
          'Content-Type': 'application/json',
          auth: 'eyJhbGciOiJIUzI1NiJ9.eyJpZCI6ImRlbW8tdXNlci0xMjMifQ.demo-jwt-token-for-demo-mode',
          onboarding: 'true',
        },
      };
    },
  },
  {
    method: 'GET',
    path: '/auth/can-register',
    handler: () => ({
      status: 200,
      body: { register: true },
    }),
  },
  {
    method: 'POST',
    path: '/auth/oauth/LOCAL/exists',
    handler: () => ({
      status: 200,
      body: { token: '' },
    }),
  },
  {
    method: 'POST',
    path: '/auth/forgot',
    handler: () => ({
      status: 200,
      body: { forgot: true },
    }),
  },
  {
    method: 'POST',
    path: '/auth/forgot-return',
    handler: () => ({
      status: 200,
      body: { reset: true },
    }),
  },
  {
    method: 'POST',
    path: '/auth/resend-activation',
    handler: () => ({
      status: 200,
      body: { success: true },
    }),
  },

  // ─── User ───────────────────────────────────────────────────────
  {
    method: 'GET',
    path: '/user/self',
    handler: () => ({
      status: 200,
      body: {
        id: 'demo-user-123',
        name: 'Demo User',
        email: 'demo@kwiksocial.com',
        provider: 'LOCAL',
        providerId: null,
        profilePicture: null,
        isSuperAdmin: false,
        createdAt: '2024-01-15T08:00:00.000Z',
        updatedAt: '2024-06-20T12:00:00.000Z',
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
      },
    }),
  },
  {
    method: 'POST',
    path: '/user/t',
    handler: () => ({
      status: 200,
      body: { track: 'demo-track-id-789' },
    }),
  },
  {
    method: 'GET',
    path: '/user/chatbase-token',
    handler: () => ({
      status: 200,
      body: { token: 'demo-chatbase-token' },
    }),
  },
  {
    method: 'GET',
    path: '/user/oauth-app',
    handler: () => ({
      status: 200,
      body: [],
    }),
  },
  {
    method: 'GET',
    path: '/user/approved-apps',
    handler: () => ({
      status: 200,
      body: [],
    }),
  },
  {
    method: 'GET',
    path: '/user/personal',
    handler: () => ({
      status: 200,
      body: {
        id: 'demo-user-123',
        email: 'demo@kwiksocial.com',
        name: 'Demo User',
        profilePicture: null,
        timezone: 'America/New_York',
        language: 'en',
      },
    }),
  },
  {
    method: 'GET',
    path: '/user/organizations',
    handler: () => ({
      status: 200,
      body: [
        {
          id: 'demo-org-456',
          name: 'Demo Organization',
          users: [{ role: 'ADMIN' }],
        },
      ],
    }),
  },
  {
    method: 'POST',
    path: '/user/change-org',
    handler: () => ({
      status: 200,
      body: {},
    }),
  },
  {
    method: 'POST',
    path: '/user/logout',
    handler: () => ({
      status: 200,
      body: {},
      headers: {
        logout: 'true',
      },
    }),
  },
  {
    method: 'GET',
    path: '/user/subscription',
    handler: () => ({
      status: 200,
      body: {
        subscription: {
          subscriptionTier: 'ULTIMATE',
          totalChannels: 10000,
          isLifetime: false,
        },
      },
    }),
  },
  {
    method: 'GET',
    path: '/user/email-notifications',
    handler: () => ({
      status: 200,
      body: {
        email: true,
        push: true,
        marketing: false,
      },
    }),
  },

  // ─── Integrations ───────────────────────────────────────────────
  {
    method: 'GET',
    path: '/integrations/list',
    handler: () => ({
      status: 200,
      body: {
        integrations: [
          {
            id: 'demo-int-youtube',
            name: 'My YouTube Channel',
            identifier: 'youtube',
            providerIdentifier: 'YOUTUBE',
            active: true,
            picture:
              'https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/YouTube_full-color_icon_%282017%29.svg/128px-YouTube_full-color_icon_%282017%29.svg.png',
          },
          {
            id: 'demo-int-instagram',
            name: 'My Instagram',
            identifier: 'instagram',
            providerIdentifier: 'INSTAGRAM',
            active: true,
            picture:
              'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Instagram_icon.png/128px-Instagram_icon.png',
          },
          {
            id: 'demo-int-facebook',
            name: 'My Facebook Page',
            identifier: 'facebook',
            providerIdentifier: 'FACEBOOK',
            active: true,
            picture:
              'https://upload.wikimedia.org/wikipedia/en/thumb/0/04/Facebook_f_logo_%282023%29.svg/128px-Facebook_f_logo_%282023%29.svg.png',
          },
          {
            id: 'demo-int-linkedin',
            name: 'My LinkedIn Profile',
            identifier: 'linkedin',
            providerIdentifier: 'LINKEDIN',
            active: true,
            picture:
              'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/LinkedIn_logo_initials.png/128px-LinkedIn_logo_initials.png',
          },
          {
            id: 'demo-int-twitter',
            name: 'My Twitter/X',
            identifier: 'twitter',
            providerIdentifier: 'TWITTER',
            active: true,
            picture:
              'https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/X_logo_2023_original.svg/128px-X_logo_2023_original.svg.png',
          },
          {
            id: 'demo-int-tiktok',
            name: 'My TikTok',
            identifier: 'tiktok',
            providerIdentifier: 'TIKTOK',
            active: false,
            picture:
              'https://upload.wikimedia.org/wikipedia/en/thumb/a/a9/TikTok_logo.svg/128px-TikTok_logo.svg.png',
          },
          {
            id: 'demo-int-pinterest',
            name: 'My Pinterest',
            identifier: 'pinterest',
            providerIdentifier: 'PINTEREST',
            active: false,
            picture:
              'https://upload.wikimedia.org/wikipedia/commons/thumb/0/08/Pinterest-logo.png/128px-Pinterest-logo.png',
          },
        ],
      },
    }),
  },
  {
    method: 'GET',
    path: '/integrations',
    handler: () => ({
      status: 200,
      body: {
        social: [
          {
            identifier: 'facebook',
            name: 'Facebook',
            isExternal: false,
            isWeb3: false,
            isChromeExtension: false,
          },
          {
            identifier: 'instagram',
            name: 'Instagram',
            isExternal: false,
            isWeb3: false,
            isChromeExtension: false,
          },
          {
            identifier: 'linkedin',
            name: 'LinkedIn',
            isExternal: false,
            isWeb3: false,
            isChromeExtension: false,
          },
          {
            identifier: 'pinterest',
            name: 'Pinterest',
            isExternal: false,
            isWeb3: false,
            isChromeExtension: false,
          },
          {
            identifier: 'tiktok',
            name: 'TikTok',
            isExternal: false,
            isWeb3: false,
            isChromeExtension: false,
            toolTip: 'This platform uses a browser extension',
          },
          {
            identifier: 'twitter',
            name: 'Twitter / X',
            isExternal: false,
            isWeb3: false,
            isChromeExtension: false,
          },
          {
            identifier: 'youtube',
            name: 'YouTube',
            isExternal: false,
            isWeb3: false,
            isChromeExtension: false,
          },
        ],
        article: [
          {
            identifier: 'medium',
            name: 'Medium',
          },
        ],
      },
    }),
  },
  {
    method: 'GET',
    path: '/integrations/mentions',
    handler: () => ({
      status: 200,
      body: [],
    }),
  },

  // ─── Announcements ──────────────────────────────────────────────
  {
    method: 'GET',
    path: '/announcements',
    handler: () => ({
      status: 200,
      body: [],
    }),
  },

  // ─── Billing ────────────────────────────────────────────────────
  {
    method: 'GET',
    path: '/billing/is-trial-finished',
    handler: () => ({
      status: 200,
      body: { finished: true },
    }),
  },
  {
    method: 'POST',
    path: '/billing/finish-trial',
    handler: () => ({
      status: 200,
      body: { finished: true },
    }),
  },
  {
    method: 'GET',
    path: '/billing/check/',
    handler: () => ({
      status: 200,
      body: { ok: true },
    }),
  },
  {
    method: 'GET',
    path: '/billing/portal',
    handler: () => ({
      status: 200,
      body: { portal: 'https://billing.example.com/portal' },
    }),
  },
  {
    method: 'GET',
    path: '/billing/prorate',
    handler: () => ({
      status: 200,
      body: { amount: 0 },
    }),
  },
  {
    method: 'POST',
    path: '/billing/subscribe',
    handler: () => ({
      status: 200,
      body: { success: true },
    }),
  },
  {
    method: 'POST',
    path: '/billing/cancel',
    handler: () => ({
      status: 200,
      body: { cancelled: true },
    }),
  },
  {
    method: 'GET',
    path: '/billing/check-discount',
    handler: () => ({
      status: 200,
      body: { discount: null },
    }),
  },
  {
    method: 'GET',
    path: '/billing/embedded',
    handler: () => ({
      status: 200,
      body: { url: '' },
    }),
  },
  {
    method: 'GET',
    path: '/billing/lifetime',
    handler: () => ({
      status: 200,
      body: { available: false },
    }),
  },

  // ─── Autopost ───────────────────────────────────────────────────
  {
    method: 'GET',
    path: '/autopost',
    handler: () => ({
      status: 200,
      body: [],
    }),
  },
  {
    method: 'POST',
    path: '/autopost',
    handler: () => ({
      status: 200,
      body: { id: 'demo-autopost-1' },
    }),
  },
  {
    method: 'GET',
    path: '/autopost/send',
    handler: () => ({
      status: 200,
      body: { sent: true },
    }),
  },

  // ─── Media ──────────────────────────────────────────────────────
  {
    method: 'GET',
    path: '/media',
    handler: () => ({
      status: 200,
      body: {
        data: [],
        total: 0,
      },
    }),
  },
  {
    method: 'POST',
    path: '/media/save-media',
    handler: () => ({
      status: 200,
      body: { id: 'demo-media-1' },
    }),
  },
  {
    method: 'DELETE',
    path: '/media/',
    handler: () => ({
      status: 200,
      body: { deleted: true },
    }),
  },

  // ─── Brands ─────────────────────────────────────────────────────
  {
    method: 'GET',
    path: '/custom/brands',
    handler: () => ({
      status: 200,
      body: [],
    }),
  },
  {
    method: 'POST',
    path: '/custom/brands',
    handler: () => ({
      status: 200,
      body: { id: 'demo-brand-1' },
    }),
  },
  {
    method: 'PUT',
    path: '/custom/brands/',
    handler: () => ({
      status: 200,
      body: { updated: true },
    }),
  },
  {
    method: 'DELETE',
    path: '/custom/brands/',
    handler: () => ({
      status: 200,
      body: { deleted: true },
    }),
  },

  // ─── Third Party ────────────────────────────────────────────────
  {
    method: 'GET',
    path: '/third-party',
    handler: () => ({
      status: 200,
      body: [],
    }),
  },
  {
    method: 'GET',
    path: '/third-party/list',
    handler: () => ({
      status: 200,
      body: [],
    }),
  },

  // ─── Webhooks ───────────────────────────────────────────────────
  {
    method: 'GET',
    path: '/webhooks',
    handler: () => ({
      status: 200,
      body: [],
    }),
  },
  {
    method: 'POST',
    path: '/webhooks',
    handler: () => ({
      status: 200,
      body: { id: 'demo-webhook-1' },
    }),
  },

  // ─── Notifications ──────────────────────────────────────────────
  {
    method: 'GET',
    path: '/notifications',
    handler: () => ({
      status: 200,
      body: [],
    }),
  },

  // ─── Analytics ──────────────────────────────────────────────────
  {
    method: 'GET',
    path: '/analytics/',
    handler: () => ({
      status: 200,
      body: [
        {
          label: 'Total Followers',
          data: [
            { total: 15200, date: '2024-07-01' },
            { total: 15800, date: '2024-07-02' },
            { total: 16100, date: '2024-07-03' },
            { total: 16700, date: '2024-07-04' },
            { total: 17200, date: '2024-07-05' },
            { total: 17800, date: '2024-07-06' },
            { total: 18300, date: '2024-07-07' },
          ],
          percentageChange: 12.5,
        },
        {
          label: 'Engagement Rate',
          data: [
            { total: 4, date: '2024-07-01' },
            { total: 5, date: '2024-07-02' },
            { total: 4, date: '2024-07-03' },
            { total: 6, date: '2024-07-04' },
            { total: 5, date: '2024-07-05' },
            { total: 7, date: '2024-07-06' },
            { total: 6, date: '2024-07-07' },
          ],
          average: true,
          percentageChange: 2.1,
        },
        {
          label: 'Total Posts',
          data: [
            { total: 42, date: '2024-07-01' },
            { total: 48, date: '2024-07-02' },
            { total: 55, date: '2024-07-03' },
            { total: 61, date: '2024-07-04' },
            { total: 67, date: '2024-07-05' },
            { total: 73, date: '2024-07-06' },
            { total: 80, date: '2024-07-07' },
          ],
          percentageChange: 8.3,
        },
      ],
    }),
  },

  // ─── Copilot / Agent ────────────────────────────────────────────
  {
    method: 'GET',
    path: '/copilot/list',
    handler: () => ({
      status: 200,
      body: [],
    }),
  },

  // ─── Admin ──────────────────────────────────────────────────────
  {
    method: 'GET',
    path: '/admin/stats',
    handler: () => ({
      status: 200,
      body: {
        users: 1234,
        posts: 5678,
        organizations: 234,
      },
    }),
  },
  {
    method: 'GET',
    path: '/admin/errors',
    handler: () => ({
      status: 200,
      body: [],
    }),
  },
];

'use client';

import { ReactNode, useEffect, useState } from 'react';
import { mockHandlers } from './handlers';

export function MswProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {

    // Only activate in demo mode
    const isDemoMode =
      typeof window !== 'undefined' &&
      (process.env.NEXT_PUBLIC_DEMO_MODE === 'true' ||
        new URL(window.location.href).searchParams.has('demo_mode'));

    if (!isDemoMode) {
      setReady(true);
      return;
    }

    const originalFetch = window.fetch.bind(window);

    // Intercept fetch calls and match against mock handlers
    window.fetch = async (
      input: RequestInfo | URL,
      init?: RequestInit
    ): Promise<Response> => {
      const requestUrl =
        typeof input === 'string'
          ? input
          : input instanceof URL
            ? input.href
            : input.url;

      const method = (init?.method || 'GET').toUpperCase();

      // Try to parse the request body
      let body: any = undefined;
      if (init?.body && typeof init.body === 'string') {
        try {
          body = JSON.parse(init.body);
        } catch {
          body = init.body;
        }
      }

      // Find a matching mock handler
      const handler = mockHandlers.find((h) => {
        if (h.method !== method) return false;
        // Match path as a substring of the request URL
        // This handles both absolute URLs (http://localhost:3000/auth/login)
        // and relative URLs (/auth/login)
        return requestUrl.includes(h.path);
      });

      if (handler) {
        const result = handler.handler(requestUrl, body);

        const responseInit: ResponseInit = {
          status: result.status,
          statusText: result.status === 200 ? 'OK' : 'Error',
          headers: {
            ...result.headers,
            'Content-Type': 'application/json',
          },
        };

        return new Response(JSON.stringify(result.body), responseInit);
      }

      // For unhandled requests in demo mode, log and return a graceful fallback
      if (method === 'GET') {
        console.warn(
          `[Demo Mode] Unhandled GET ${requestUrl} — returning empty data`
        );
        return new Response(JSON.stringify({ data: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      if (method === 'POST' || method === 'PUT' || method === 'PATCH') {
        console.warn(
          `[Demo Mode] Unhandled ${method} ${requestUrl} — returning success`
        );
        return new Response(JSON.stringify({ success: true }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      console.warn(
        `[Demo Mode] Unhandled ${method} ${requestUrl} — bypassing to real fetch`
      );
      return originalFetch(input, init);
    };

    console.log('[Demo Mode] Mock interceptor activated');
    setReady(true);

    return () => {
      window.fetch = originalFetch;
    };
  }, []);

  // Block rendering until MSW/mock interceptor is ready
  // This prevents race conditions where fetch calls happen before mocking is active
  if (!ready) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh',
          color: '#fff',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              width: 48,
              height: 48,
              border: '3px solid var(--brand-accent)',
              borderTopColor: 'transparent',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite',
              margin: '0 auto 16px',
            }}
          />
          <div style={{ fontSize: 14, opacity: 0.7 }}>
            Initializing demo environment...
          </div>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return <>{children}</>;
}

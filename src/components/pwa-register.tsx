'use client';

import { useEffect } from 'react';

// Registers the service worker in production so the app is installable and
// hashed static assets are cached. No-op in development.
export function PwaRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        /* registration failures are non-fatal */
      });
    }
  }, []);

  return null;
}

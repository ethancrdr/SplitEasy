'use client';

import { useEffect } from 'react';

// Replaces the root layout when an error is thrown above it, so it must render
// its own <html>/<body> and cannot rely on providers or theme variables.
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="es">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'system-ui, sans-serif',
          background: '#0f1311',
          color: '#f4f6f5',
          textAlign: 'center',
          padding: '24px',
        }}
      >
        <h1 style={{ fontSize: 22, fontWeight: 600, margin: 0 }}>Algo salió mal</h1>
        <p style={{ marginTop: 8, color: '#9aa6a2', maxWidth: 360 }}>
          Ocurrió un error inesperado. Intenta recargar la página.
        </p>
        <button
          type="button"
          onClick={reset}
          style={{
            marginTop: 24,
            border: 'none',
            borderRadius: 14,
            background: '#1FC9A0',
            color: '#fff',
            fontWeight: 700,
            fontSize: 15,
            padding: '12px 24px',
            cursor: 'pointer',
          }}
        >
          Intentar de nuevo
        </button>
      </body>
    </html>
  );
}

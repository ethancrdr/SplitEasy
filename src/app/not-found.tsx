import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
      <p className="font-numeric text-[64px] font-semibold leading-none text-[var(--primary)]">404</p>
      <h1 className="mt-2 font-display text-[22px] font-semibold text-[var(--foreground)]">
        Página no encontrada
      </h1>
      <p className="mt-2 max-w-sm text-sm text-[var(--muted)]">
        La página que buscas no existe o fue movida.
      </p>
      <Link
        href="/dashboard"
        className="mt-6 inline-flex items-center justify-center rounded-[14px] bg-[var(--primary)] px-6 py-3 text-[15px] font-bold text-white transition-all hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
      >
        Volver al inicio
      </Link>
    </div>
  );
}

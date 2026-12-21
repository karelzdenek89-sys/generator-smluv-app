import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Přihlášení do interního reportingu',
  robots: { index: false, follow: false },
};

export default function InternalReportingLoginPage() {
  return (
    <main className="min-h-screen bg-transparent px-6 py-20 text-slate-200">
      <form
        method="post"
        action="/interni/analytics/auth"
        className="mx-auto max-w-md rounded-3xl border border-white/[0.1] lg-card p-7 sm:p-8"
      >
        <h1 className="font-serif text-2xl font-semibold tracking-tight text-[#f4ecd6]">Interní reporting</h1>
        <p className="mt-3 text-sm leading-6 text-slate-300">Zadejte přístupové heslo. Heslo se nepřenáší v URL.</p>
        <label htmlFor="reporting-secret" className="site-form-label mt-6">
          Přístupové heslo
        </label>
        <input
          id="reporting-secret"
          name="secret"
          type="password"
          autoComplete="current-password"
          required
          className="mt-2 w-full rounded-xl border lg-field px-4 py-3 text-white outline-none transition focus:border-[#e8d092]/70"
        />
        <button type="submit" className="site-button-primary mt-5 w-full justify-center">
          Přihlásit se
        </button>
      </form>
    </main>
  );
}

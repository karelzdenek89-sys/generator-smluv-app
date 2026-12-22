import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Přihlášení do interního reportingu',
  robots: { index: false, follow: false },
};

export default function InternalReportingLoginPage() {
  return (
    <main className="site-page px-5 py-16 sm:px-6 sm:py-20">
      <form
        method="post"
        action="/interni/analytics/auth"
        className="mx-auto max-w-md"
      >
        <h1 className="site-heading-lg">Interní reporting</h1>
        <p className="site-body mt-3">Zadejte přístupové heslo. Heslo se nepřenáší v URL.</p>
        <label htmlFor="reporting-secret" className="site-form-label mt-6">
          Přístupové heslo
        </label>
        <input
          id="reporting-secret"
          name="secret"
          type="password"
          autoComplete="current-password"
          required
          className="site-input"
        />
        <button type="submit" className="site-button-primary mt-6 w-full">
          Přihlásit se
        </button>
      </form>
    </main>
  );
}

'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';

type User = {
  id: string;
  username: string;
  email: string;
  displayName: string;
  emailVerified: boolean;
  createdAt: string;
  lastLoginAt: string | null;
};

type Mode = 'login' | 'register' | 'forgot' | 'reset';
type ApiResult = {
  ok?: boolean;
  authenticated?: boolean;
  user?: User;
  csrf?: string | null;
  error?: string;
  field?: string;
  message?: string;
  emailSent?: boolean;
  alreadyVerified?: boolean;
  available?: boolean;
  url?: string;
  fallback?: string;
};

/** Akce formulářů přihlášeného pohledu, u kterých se zpráva ukazuje přímo v dané sekci. */
const SECTION_ACTIONS: readonly string[] = ['profile', 'password', 'logout-all', 'delete'];
/** Chyba, která patří k jednomu poli formuláře. */
class FieldError extends Error {
  constructor(message: string, readonly field: string) { super(message); }
}

const hint = 'mt-1.5 text-sm leading-relaxed text-sand-dim';

export default function AccountHub() {
  const [user, setUser] = useState<User | null>(null);
  const [csrf, setCsrf] = useState('');
  const [mode, setMode] = useState<Mode>('login');
  const [resetToken, setResetToken] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  /** Poslední odeslaná akce – určuje jen to, u kterého formuláře se zpráva zobrazí. */
  const [noticeArea, setNoticeArea] = useState('');
  const [fieldError, setFieldError] = useState<{ id: string; text: string } | null>(null);
  /** Přihlášení se nepodařilo ověřit (výpadek sítě nebo serveru), uživatel může být přihlášený. */
  const [sessionUnknown, setSessionUnknown] = useState(false);
  const noticeRef = useRef<HTMLDivElement>(null);

  const [login, setLogin] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [register, setRegister] = useState({ username: '', email: '', displayName: '', password: '', acceptTerms: false });
  const [forgotLogin, setForgotLogin] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [profile, setProfile] = useState({ username: '', displayName: '', currentPassword: '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [deletePassword, setDeletePassword] = useState('');

  const initials = useMemo(() => {
    const source = user?.displayName || user?.username || 'U';
    return source.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || 'U';
  }, [user]);

  const api = async (action: string, payload: Record<string, unknown> = {}, csrfToken = csrf): Promise<ApiResult> => {
    const response = await fetch('/api/account', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {}) },
      cache: 'no-store',
      body: JSON.stringify({ action, ...payload }),
    });
    const body = await response.json().catch(() => ({})) as ApiResult;
    if (!response.ok) {
      const text = body.error ?? 'Požadavek se nepodařilo dokončit.';
      throw body.field ? new FieldError(text, body.field) : new Error(text);
    }
    return body;
  };

  const applySession = (body: ApiResult) => {
    if (body.user) {
      setUser(body.user);
      setProfile({ username: body.user.username, displayName: body.user.displayName, currentPassword: '' });
    }
    if (typeof body.csrf === 'string') setCsrf(body.csrf);
  };

  const loadSession = async () => {
    setSessionUnknown(false);
    try {
      const response = await fetch('/api/account', { cache: 'no-store' });
      const body = await response.json().catch(() => ({})) as ApiResult;
      if (response.ok && body.authenticated && body.user) applySession(body);
      else {
        setUser(null);
        if (response.status >= 500) setSessionUnknown(true);
      }
    } catch {
      setUser(null);
      setSessionUnknown(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const requestedMode = query.get('mode');
    if (requestedMode === 'register' || requestedMode === 'forgot' || requestedMode === 'login' || requestedMode === 'reset') setMode(requestedMode);

    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const verify = hash.get('verify');
    const reset = hash.get('reset');
    if (reset) {
      setResetToken(reset);
      setMode('reset');
      // Keep the token in the fragment until it is consumed, so refresh works.
      // Fragments are never included in HTTP requests or referrer headers.
    }
    if (verify) {
      setBusy('verify');
      void api('verify_email', { token: verify }, '')
        .then((body) => {
          applySession(body);
          setMessage('E-mail byl ověřen. Účet je teď propojen s dokumenty a případy vedenými pod touto adresou.');
          window.history.replaceState(window.history.state, '', '/moje?verified=1');
        })
        .catch((reason) => setError(reason instanceof Error ? reason.message : 'Ověření se nepodařilo.'))
        .finally(() => { setBusy(''); setLoading(false); });
    } else {
      void loadSession();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const start = (name: string) => { setBusy(name); setNoticeArea(name); setMessage(''); setError(''); setFieldError(null); setSessionUnknown(false); };
  const end = () => setBusy('');

  // Výsledek akce se musí ocitnout na obrazovce i na telefonu, kde je tlačítko hluboko pod zprávou.
  useEffect(() => {
    const element = fieldError ? document.getElementById(fieldError.id) : message || error ? noticeRef.current : null;
    if (!element) return;
    if (fieldError) element.focus({ preventScroll: true });
    const { top, bottom } = element.getBoundingClientRect();
    if (top < 72 || bottom > window.innerHeight - 24) element.scrollIntoView({ block: 'center' });
  }, [message, error, fieldError]);

  /** Chybu u známého pole ukáže přímo u něj, ostatní nahoře u formuláře. */
  const showFailure = (reason: unknown, fallback: string, fieldIds: Record<string, string>) => {
    const text = reason instanceof Error ? reason.message : fallback;
    const id = reason instanceof FieldError ? fieldIds[reason.field] : undefined;
    if (id) setFieldError({ id, text });
    else setError(text);
  };
  const fieldProps = (id: string, hintId?: string) => ({
    id,
    'aria-invalid': fieldError?.id === id ? true : undefined,
    'aria-describedby': [fieldError?.id === id ? `${id}-error` : '', hintId ?? ''].filter(Boolean).join(' ') || undefined,
  });
  const fieldMessage = (id: string) => (fieldError?.id === id
    ? <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm leading-relaxed text-red-400">{fieldError.text}</p>
    : null);

  const submitLogin = async (event: FormEvent) => {
    event.preventDefault(); start('login');
    try {
      const body = await api('login', { login, password: loginPassword }, '');
      applySession(body); setLoginPassword(''); setMessage('Jste přihlášeni.');
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Přihlášení se nezdařilo.'); }
    finally { end(); }
  };

  const submitRegister = async (event: FormEvent) => {
    event.preventDefault(); start('register');
    try {
      const body = await api('register', register, '');
      applySession(body);
      setMessage(body.emailSent === false ? 'Účet byl vytvořen. Ověřovací e-mail se nyní nepodařilo doručit; můžete jej z profilu odeslat znovu.' : 'Účet byl vytvořen. Pro propojení dokumentů a případů potvrďte e-mail.');
    } catch (reason) { showFailure(reason, 'Registrace se nezdařila.', { username: 'register-username', email: 'register-email', password: 'register-password' }); }
    finally { end(); }
  };

  const submitForgot = async (event: FormEvent) => {
    event.preventDefault(); start('forgot');
    try {
      const body = await api('forgot_password', { login: forgotLogin }, '');
      setMessage(body.message ?? 'Pokud účet existuje, odeslali jsme odkaz pro nastavení nového hesla.');
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Požadavek se nezdařil.'); }
    finally { end(); }
  };

  const submitReset = async (event: FormEvent) => {
    event.preventDefault(); start('reset');
    try {
      const body = await api('reset_password', { token: resetToken, password: newPassword }, '');
      applySession(body); setNewPassword(''); setResetToken(''); setMode('login'); setMessage('Heslo bylo změněno a jste přihlášeni.');
      window.history.replaceState(window.history.state, '', '/moje');
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Heslo se nepodařilo změnit.'); }
    finally { end(); }
  };

  const openPortal = async (target: 'documents' | 'cases') => {
    start(target);
    try {
      const body = await api('portal_link', { target });
      if (body.available && body.url) { window.location.assign(body.url); return; }
      setMessage(target === 'documents'
        ? 'Pod ověřeným e-mailem teď není dostupný placený dokument. Otevřu standardní obnovu přístupu.'
        : 'Pod ověřeným e-mailem teď není uložený případ. Otevřu standardní přehled případů.');
      if (body.fallback) window.setTimeout(() => window.location.assign(body.fallback!), 700);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Přístup se nepodařilo připravit.'); }
    finally { end(); }
  };

  const saveProfile = async (event: FormEvent) => {
    event.preventDefault(); start('profile');
    try {
      const body = await api('profile', profile); applySession(body);
      setProfile((current) => ({ ...current, currentPassword: '' })); setMessage('Profil byl uložen.');
    } catch (reason) { showFailure(reason, 'Profil se nepodařilo uložit.', { username: 'profile-username', displayName: 'profile-name' }); }
    finally { end(); }
  };

  const changePassword = async (event: FormEvent) => {
    event.preventDefault(); start('password');
    try {
      const body = await api('change_password', passwords); applySession(body);
      setPasswords({ currentPassword: '', newPassword: '' });
      setMessage('Heslo bylo změněno. Ostatní přihlášené relace byly ukončeny.');
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Heslo se nepodařilo změnit.'); }
    finally { end(); }
  };

  const resend = async () => {
    start('resend');
    try {
      const body = await api('resend_verification');
      setMessage(body.alreadyVerified ? 'E-mail už je ověřený.' : body.emailSent === false ? 'Ověřovací e-mail se nyní nepodařilo doručit. Zkuste to později.' : 'Ověřovací e-mail jsme odeslali znovu.');
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Ověřovací e-mail se nepodařilo odeslat.'); }
    finally { end(); }
  };

  const logout = async () => {
    start('logout');
    try { await api('logout'); setUser(null); setCsrf(''); setMode('login'); setMessage('Byli jste odhlášeni.'); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Odhlášení se nezdařilo.'); }
    finally { end(); }
  };

  const logoutEverywhere = async () => {
    start('logout-all');
    try {
      await api('logout_all');
      setUser(null); setCsrf(''); setMode('login');
      setMessage('Všechna přihlášená zařízení byla odhlášena.');
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Relace se nepodařilo ukončit.'); }
    finally { end(); }
  };

  const removeAccount = async (event: FormEvent) => {
    event.preventDefault();
    if (!window.confirm('Opravdu chcete smazat účet? Zakoupené dokumenty a uložené případy mají vlastní retenční režim a nesmažou se automaticky spolu s účtem.')) return;
    start('delete');
    try {
      await api('delete_account', { password: deletePassword });
      setUser(null); setCsrf(''); setDeletePassword(''); setMode('login');
      setMessage('Účet byl smazán. Dokumenty a případy zůstávají dostupné původními bezpečnými odkazy po dobu jejich vlastní retence.');
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Účet se nepodařilo smazat.'); }
    finally { end(); }
  };

  const notice = message || error ? (
    <div ref={noticeRef} className="space-y-3">
      {message ? <div role="status" className="text-base leading-relaxed text-cream">{message}</div> : null}
      {error ? <div role="alert" className="text-base leading-relaxed text-red-400">{error}</div> : null}
    </div>
  ) : null;

  const signedIn = Boolean(user) && mode !== 'reset';
  const noticeBySection = signedIn && SECTION_ACTIONS.includes(noticeArea);
  const sectionNotice = (...areas: string[]) => (noticeBySection && areas.includes(noticeArea) ? notice : null);

  const header = (
    <header>
      <h1 className="site-heading-xl">Můj účet</h1>
      <p className="site-body mt-4">Účet je dobrovolný. Nákup ani stažení dokumentu jej nevyžaduje. Po ověření e-mailu propojí přístup k dokumentům a případům vedeným pod stejnou adresou.</p>
    </header>
  );

  if (loading) {
    return (
      <main className="site-page py-12 sm:py-20">
        <div className="site-frame">
          <div className="max-w-xl">
            {header}
            <div className="site-content-card mt-10 flex min-h-80 items-center justify-center p-6">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-gold border-t-transparent motion-reduce:animate-none" role="img" aria-label="Načítání" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="site-page py-12 sm:py-20">
      <div className="site-frame">
        <div className="max-w-xl">
          {header}

          {!user || mode === 'reset' ? (
            <>
              <section className="site-content-card mt-10 p-5 sm:p-8">
                <div className="mb-6 flex flex-wrap gap-x-3 border-b sm:gap-x-6 border-[var(--line)]" role="group" aria-label="Přístup k účtu">
                  {([['login','Přihlášení'],['register','Registrace'],['forgot','Zapomenuté heslo']] as const).map(([key,label]) => (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={mode === key}
                      onClick={() => { setMode(key); setError(''); setMessage(''); setFieldError(null); }}
                      className={`-mb-px min-h-11 border-b-2 text-sm transition-colors sm:text-base ${mode === key ? 'border-gold font-medium text-cream' : 'border-transparent text-sand-dim hover:text-gold-light'}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {sessionUnknown ? (
                  <div className="mb-6">
                    <p role="alert" className="text-base leading-relaxed text-red-400">Nepodařilo se ověřit, zda jste přihlášeni. Zkontrolujte připojení.</p>
                    <button type="button" onClick={() => { setLoading(true); void loadSession(); }} className="site-button-secondary mt-4">Zkusit znovu</button>
                  </div>
                ) : null}
                {notice ? <div className="mb-6">{notice}</div> : null}

                {mode === 'login' ? (
                  <form onSubmit={submitLogin} className="space-y-5">
                    <div>
                      <label htmlFor="login-id" className="site-form-label">Uživatelské jméno nebo e-mail</label>
                      <input id="login-id" className="site-input" autoComplete="username" autoCapitalize="none" value={login} onChange={(e) => setLogin(e.target.value)} required />
                    </div>
                    <div>
                      <label htmlFor="login-password" className="site-form-label">Heslo</label>
                      <input id="login-password" type="password" className="site-input" autoComplete="current-password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} required />
                    </div>
                    <button type="submit" disabled={busy === 'login'} className="site-button-primary w-full">{busy === 'login' ? 'Přihlašuji…' : 'Přihlásit se'}</button>
                  </form>
                ) : null}

                {mode === 'register' ? (
                  <form onSubmit={submitRegister} className="space-y-5">
                    <div>
                      <label htmlFor="register-username" className="site-form-label">Uživatelské jméno</label>
                      <input {...fieldProps('register-username', 'register-username-hint')} className="site-input" autoComplete="username" autoCapitalize="none" value={register.username} onChange={(e) => setRegister((c) => ({...c, username:e.target.value}))} required minLength={3} maxLength={32} />
                      <p id="register-username-hint" className={hint}>3–32 znaků; písmena, čísla, tečka, pomlčka nebo podtržítko.</p>
                      {fieldMessage('register-username')}
                    </div>
                    <div>
                      <label htmlFor="register-email" className="site-form-label">E-mail</label>
                      <input {...fieldProps('register-email')} type="email" className="site-input" autoComplete="email" value={register.email} onChange={(e) => setRegister((c) => ({...c, email:e.target.value}))} required />
                      {fieldMessage('register-email')}
                    </div>
                    <div>
                      <label htmlFor="register-name" className="site-form-label">Zobrazované jméno <span className="text-sand-dim">(volitelné)</span></label>
                      <input id="register-name" className="site-input" autoComplete="name" value={register.displayName} onChange={(e) => setRegister((c) => ({...c, displayName:e.target.value}))} maxLength={80} />
                    </div>
                    <div>
                      <label htmlFor="register-password" className="site-form-label">Heslo</label>
                      <input {...fieldProps('register-password', 'register-password-hint')} type="password" className="site-input" autoComplete="new-password" value={register.password} onChange={(e) => setRegister((c) => ({...c, password:e.target.value}))} required minLength={10} maxLength={128} />
                      <p id="register-password-hint" className={hint}>Alespoň 10 znaků. Použijte heslo, které nepoužíváte u jiné služby.</p>
                      {fieldMessage('register-password')}
                    </div>
                    <label className="flex items-start gap-3 text-sm leading-relaxed text-sand">
                      <input type="checkbox" checked={register.acceptTerms} onChange={(e) => setRegister((c) => ({...c, acceptTerms:e.target.checked}))} className="mt-0.5 h-5 w-5 shrink-0 accent-gold" required />
                      <span>Potvrzuji, že jsem se seznámil(a) s <Link href="/obchodni-podminky" className="link-gold-elegant">obchodními podmínkami</Link> a <Link href="/gdpr" className="link-gold-elegant">zásadami ochrany osobních údajů</Link>. Nejde o souhlas s marketingem.</span>
                    </label>
                    <button type="submit" disabled={busy === 'register'} className="site-button-primary w-full">{busy === 'register' ? 'Vytvářím účet…' : 'Vytvořit účet'}</button>
                  </form>
                ) : null}

                {mode === 'forgot' ? (
                  <form onSubmit={submitForgot} className="space-y-5">
                    <p className="text-base leading-relaxed text-sand">Zadejte uživatelské jméno nebo e-mail. Pokud účet existuje, pošleme jednorázový odkaz platný 60 minut.</p>
                    <div>
                      <label htmlFor="forgot-login" className="site-form-label">Uživatelské jméno nebo e-mail</label>
                      <input id="forgot-login" className="site-input" autoComplete="username" autoCapitalize="none" value={forgotLogin} onChange={(e) => setForgotLogin(e.target.value)} required />
                    </div>
                    <button type="submit" disabled={busy === 'forgot'} className="site-button-primary w-full">{busy === 'forgot' ? 'Odesílám…' : 'Poslat odkaz pro nové heslo'}</button>
                  </form>
                ) : null}

                {mode === 'reset' ? (
                  <form onSubmit={submitReset} className="space-y-5">
                    <p className="text-base leading-relaxed text-sand">Nastavte nové heslo. Po úspěšné změně budou staré relace zneplatněny.</p>
                    <div>
                      <label htmlFor="reset-password" className="site-form-label">Nové heslo</label>
                      <input id="reset-password" type="password" className="site-input" autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={10} maxLength={128} />
                    </div>
                    {!resetToken ? <p className="text-sm leading-relaxed text-red-400">Odkaz pro změnu hesla chybí nebo byl z adresy odstraněn. Vyžádejte si nový.</p> : null}
                    <button type="submit" disabled={busy === 'reset' || !resetToken} className="site-button-primary w-full">{busy === 'reset' ? 'Měním heslo…' : 'Nastavit nové heslo'}</button>
                  </form>
                ) : null}
              </section>

              <aside className="mt-12">
                <h2 className="text-lg">Bez účtu to dál funguje</h2>
                <p className="mt-2 text-base leading-relaxed text-sand">Zakoupené dokumenty a případy můžete dál otevírat přes bezpečné odkazy zasílané na e-mail z objednávky. Odkazy fungují po dobu své platnosti; nikomu je nepřeposílejte.</p>
                <div className="mt-3 flex flex-wrap gap-x-8">
                  <Link href="/zakaznicka-zona" className="link-gold-elegant inline-flex min-h-11 items-center">Moje dokumenty</Link>
                  <Link href="/moje-pripady" className="link-gold-elegant inline-flex min-h-11 items-center">Moje případy</Link>
                </div>
              </aside>
            </>
          ) : (
            <>
              {notice && !noticeBySection ? <div className="mt-8">{notice}</div> : null}

              <section className="mt-10 flex flex-col gap-5 border-t border-[var(--line)] pt-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[var(--line-strong)] text-base font-semibold text-gold-light" aria-hidden="true">{initials}</div>
                  <div className="min-w-0">
                    <h2 className="truncate text-lg">{user.displayName || 'Zákaznický účet'}</h2>
                    <p className="truncate text-sm text-sand">{user.email}</p>
                    <p className="truncate text-sm text-sand-dim">@{user.username}</p>
                    <p className="text-sm text-sand-dim">{user.emailVerified ? 'E-mail ověřen' : 'E-mail čeká na ověření'}</p>
                  </div>
                </div>
                <button type="button" onClick={() => void logout()} disabled={busy === 'logout'} className="site-button-secondary shrink-0">Odhlásit se</button>
              </section>

              {!user.emailVerified ? (
                <section className="site-content-card mt-8 p-5 sm:p-6">
                  <h3 className="text-lg">Ověřte e-mail pro propojení dat</h3>
                  <p className="mt-2 text-base leading-relaxed text-sand">Bez ověření e-mailu účet nezpřístupní dokumenty ani případy. Tím bráníme tomu, aby někdo připojil cizí objednávky pouze znalostí adresy.</p>
                  <button type="button" onClick={() => void resend()} disabled={busy === 'resend'} className="site-button-primary mt-5">{busy === 'resend' ? 'Odesílám…' : 'Poslat ověřovací e-mail znovu'}</button>
                </section>
              ) : null}

              <section className="rows mt-8" aria-label="Zákaznické služby">
                <article className="py-6">
                  <h2 className="text-lg">Moje dokumenty</h2>
                  <p className="mt-2 text-base leading-relaxed text-sand">Otevřete dokumenty, které jsou ještě dostupné v online archivu. Ověřený účet připraví bezpečný přístup bez dalšího e-mailu.</p>
                  <button type="button" disabled={!user.emailVerified || busy === 'documents'} onClick={() => void openPortal('documents')} className={`${user.emailVerified ? 'site-button-primary' : 'site-button-secondary'} mt-4 w-full sm:w-auto`}>{busy === 'documents' ? 'Připravuji…' : 'Otevřít Moje dokumenty'}</button>
                </article>
                <article className="py-6">
                  <h2 className="text-lg">Moje případy</h2>
                  <p className="mt-2 text-base leading-relaxed text-sand">Pronájem, převod vozidla a zakázka na jednom místě: stav, termín, checklist a připomínky podle typu případu.</p>
                  <button type="button" disabled={!user.emailVerified || busy === 'cases'} onClick={() => void openPortal('cases')} className="site-button-secondary mt-4 w-full sm:w-auto">{busy === 'cases' ? 'Připravuji…' : 'Otevřít Moje případy'}</button>
                </article>
              </section>

              <section id="profil" className="mt-16 space-y-16">
                <form onSubmit={saveProfile}>
                  <h2 className="text-xl">Údaje účtu</h2>
                  <div className="mt-6 space-y-5">
                    <div>
                      <label htmlFor="profile-username" className="site-form-label">Uživatelské jméno</label>
                      <input {...fieldProps('profile-username')} className="site-input" autoComplete="username" autoCapitalize="none" value={profile.username} onChange={(e) => setProfile((c) => ({...c,username:e.target.value}))} minLength={3} maxLength={32} />
                      {fieldMessage('profile-username')}
                    </div>
                    <div>
                      <label htmlFor="profile-name" className="site-form-label">Zobrazované jméno</label>
                      <input {...fieldProps('profile-name')} className="site-input" autoComplete="name" value={profile.displayName} onChange={(e) => setProfile((c) => ({...c,displayName:e.target.value}))} maxLength={80} />
                      {fieldMessage('profile-name')}
                    </div>
                    <div>
                      <label htmlFor="profile-email" className="site-form-label">Ověřený e-mail pro propojení</label>
                      <input id="profile-email" type="email" className="site-input opacity-70" autoComplete="email" aria-describedby="profile-email-hint" value={user.email} readOnly />
                      <p id="profile-email-hint" className={hint}>E-mail je vazba na objednávky a případy. Z bezpečnostních důvodů jej v samoobsluze neměníme; změnu vyřeší podpora po ověření identity.</p>
                    </div>
                    {profile.username.trim().toLowerCase() !== user.username.trim().toLowerCase() ? (
                      <div>
                        <label htmlFor="profile-password" className="site-form-label">Aktuální heslo pro změnu uživatelského jména</label>
                        <input id="profile-password" type="password" className="site-input" autoComplete="current-password" value={profile.currentPassword} onChange={(e) => setProfile((c) => ({...c,currentPassword:e.target.value}))} required />
                      </div>
                    ) : null}
                    {sectionNotice('profile')}
                    <button type="submit" disabled={busy === 'profile'} className="site-button-secondary w-full sm:w-auto">{busy === 'profile' ? 'Ukládám…' : 'Uložit profil'}</button>
                  </div>
                </form>

                <form onSubmit={changePassword}>
                  <h2 className="text-xl">Změnit heslo</h2>
                  <p className="mt-2 text-base leading-relaxed text-sand">Po změně hesla ukončíme všechny ostatní relace a vytvoříme novou relaci pro tento prohlížeč.</p>
                  <div className="mt-6 space-y-5">
                    <div>
                      <label htmlFor="current-password" className="site-form-label">Aktuální heslo</label>
                      <input id="current-password" type="password" className="site-input" autoComplete="current-password" value={passwords.currentPassword} onChange={(e) => setPasswords((c) => ({...c,currentPassword:e.target.value}))} required />
                    </div>
                    <div>
                      <label htmlFor="new-password" className="site-form-label">Nové heslo</label>
                      <input id="new-password" type="password" className="site-input" autoComplete="new-password" value={passwords.newPassword} onChange={(e) => setPasswords((c) => ({...c,newPassword:e.target.value}))} required minLength={10} maxLength={128} />
                    </div>
                    {sectionNotice('password', 'logout-all')}
                    <div className="flex flex-col gap-x-6 gap-y-3 sm:flex-row sm:items-center">
                      <button type="submit" disabled={busy === 'password'} className="site-button-secondary">{busy === 'password' ? 'Měním…' : 'Změnit heslo'}</button>
                      <button type="button" disabled={busy === 'logout-all'} onClick={() => void logoutEverywhere()} className="link-gold-elegant min-h-11 disabled:opacity-60">{busy === 'logout-all' ? 'Ukončuji relace…' : 'Odhlásit všechna zařízení'}</button>
                    </div>
                  </div>
                </form>
              </section>

              <section className="mt-16">
                <h2 className="text-xl">Smazání účtu</h2>
                <p className="mt-2 text-base leading-relaxed text-sand">Smazáním účtu odstraníme profil, přihlašovací údaje, ověřovací/resetovací tokeny a relace. Zakoupené dokumenty a případy jsou samostatné záznamy s vlastní retenční dobou; účet je nemaže automaticky, aby nedošlo k nechtěné ztrátě zaplaceného obsahu nebo evidence případu.</p>
                <form onSubmit={removeAccount} className="mt-6 space-y-5">
                  <div>
                    <label htmlFor="delete-password" className="site-form-label">Potvrďte heslem</label>
                    <input id="delete-password" type="password" className="site-input" autoComplete="current-password" value={deletePassword} onChange={(e) => setDeletePassword(e.target.value)} required />
                  </div>
                  {sectionNotice('delete')}
                  <button type="submit" disabled={busy === 'delete'} className="site-button-secondary w-full !border-red-400/50 !text-red-400 sm:w-auto">{busy === 'delete' ? 'Mažu…' : 'Smazat účet'}</button>
                </form>
              </section>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

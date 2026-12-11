import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Banknote, Check, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { getCurrentUser, signIn, signOut } from "./authApi.js";
import ThemeToggle from "./ThemeToggle.jsx";
import { useTheme } from "./useTheme.js";

function getAdminDestination(from) {
  return typeof from === "string"
    && from !== "/admin/login"
    && (from === "/admin" || from.startsWith("/admin/"))
    ? from
    : "/admin";
}

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const emailInput = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const destination = getAdminDestination(location.state?.from);

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((user) => {
        if (active && user?.role === "ADMIN") {
          navigate(destination, { replace: true });
        } else if (active && user) {
          setError("A customer account is currently signed in. Enter administrator credentials to switch accounts.");
        }
      })
      .catch((sessionError) => {
        if (active) setError(sessionError.message);
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });
    return () => {
      active = false;
    };
  }, [destination, navigate]);

  useEffect(() => {
    if (!checkingSession) emailInput.current?.focus();
  }, [checkingSession]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const user = await signIn({ email, password });
      if (user?.role !== "ADMIN") {
        try {
          await signOut();
          setError("This account does not have administrator access. Please use an admin account.");
        } catch (signOutError) {
          const reason = signOutError instanceof Error ? signOutError.message : "The session could not be ended.";
          setError(`This account does not have administrator access. ${reason}`);
        }
        return;
      }
      navigate(destination, { replace: true });
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not sign in to the admin console.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="admin-login-page">
      <div className="admin-login-shell">
        <header className="admin-login-header">
          <Link aria-label="BankFlow home" className="admin-login-brand" to="/">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-400 text-[#0b1b2b]">
              <Banknote size={19} strokeWidth={2.2} />
            </span>
            <span>
              <span className="block text-[13px] font-extrabold tracking-[0.12em]">BANKFLOW</span>
              <span className="mt-0.5 block text-[10px] font-medium tracking-wide opacity-60">ADMIN CONSOLE</span>
            </span>
          </Link>
          <ThemeToggle compact onToggle={toggleTheme} theme={theme} />
        </header>

        <section className="admin-login-card">
          <aside className="admin-login-hero">
            <span aria-hidden="true" className="admin-login-orbit admin-login-orbit-one" />
            <span aria-hidden="true" className="admin-login-orbit admin-login-orbit-two" />
            <div className="relative z-10">
              <span className="admin-login-shield"><ShieldCheck size={23} /></span>
              <p className="mt-7 text-[10px] font-bold uppercase tracking-[0.2em] text-blue-200">Administrator access</p>
              <h1 className="mt-3 max-w-sm font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-[38px]">
                Operations, at a glance.
              </h1>
              <p className="mt-4 max-w-sm text-sm leading-6 text-blue-100/75">
                Sign in to manage accounts, review activity, and keep BankFlow moving.
              </p>
            </div>
            <div className="relative z-10 mt-10 space-y-3 text-xs font-medium text-blue-100/85">
              <p className="flex items-center gap-2"><Check size={14} /> Centralized operations dashboard</p>
              <p className="flex items-center gap-2"><Check size={14} /> Account and transaction oversight</p>
            </div>
          </aside>

          <div className="admin-login-form">
            <span className="admin-login-form-icon"><ShieldCheck size={20} /></span>
            <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-700">Protected workspace</p>
            <h2 className="mt-2 font-display text-[28px] font-extrabold tracking-tight text-slate-900">Admin sign in</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Use your administrator account to continue.
            </p>

            {error && <p className="mt-5 rounded-xl bg-rose-50 px-4 py-3 text-sm leading-5 text-rose-700" role="alert">{error}</p>}

            <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
              <label className="block text-xs font-semibold text-slate-700">
                Email address
                <input
                  autoComplete="username"
                  className="admin-login-input mt-2"
                  maxLength={254}
                  onChange={(event) => setEmail(event.target.value)}
                  ref={emailInput}
                  required
                  type="email"
                  value={email}
                />
              </label>
              <label className="block text-xs font-semibold text-slate-700">
                Password
                <span className="admin-login-password mt-2">
                  <input
                    autoComplete="current-password"
                    className="admin-login-input"
                    maxLength={72}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                    type={passwordVisible ? "text" : "password"}
                    value={password}
                  />
                  <button
                    aria-label={passwordVisible ? "Hide password" : "Show password"}
                    aria-pressed={passwordVisible}
                    className="admin-login-password-toggle"
                    onClick={() => setPasswordVisible((visible) => !visible)}
                    type="button"
                  >
                    {passwordVisible ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </span>
              </label>
              <button
                className="admin-login-submit"
                disabled={checkingSession || submitting}
                type="submit"
              >
                {checkingSession ? "Checking session..." : submitting ? "Signing in..." : "Sign in to admin"}
                {!checkingSession && !submitting && <ArrowRight size={16} />}
              </button>
            </form>

            <Link className="admin-login-back" to="/">Back to BankFlow</Link>
          </div>
        </section>

        <p className="admin-login-caption">Authorized administrators only · BankFlow Admin Console</p>
      </div>
    </main>
  );
}

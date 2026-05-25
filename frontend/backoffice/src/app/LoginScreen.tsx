import { useState } from "react";
import type { ChangeEvent, FormEvent, ReactNode } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  LayoutDashboard,
  LogIn,
  ScanLine,
  Eye,
  EyeOff,
  ArrowLeft,
  ChevronRight,
  Server,
} from "lucide-react";

import { api, API_BASE_URL, ApiError } from "../infrastructure/api/api";
import type { LoginResponse } from "../infrastructure/api/api";
import { useAuthStore } from "../infrastructure/auth/auth-store";

const adminRoles = new Set(["ADMIN", "ADMINISTRATOR", "OWNER", "SUPER_ADMIN"]);
const logoSrc = "/kubo-logo.png";
const loginBgSrc = "/kubo-wall.png";

/* ─── CSS ─────────────────────────────────────────────────────── */
const STYLES = `
  .lr-root,
  .lr-root *,
  .lr-root *::before,
  .lr-root *::after {
    box-sizing: border-box;
  }

  .lr-root {
    font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    display: flex;
    min-height: 100vh;
    min-height: 100dvh;
    width: 100%;
    overflow: hidden;
    background: #07090f;
  }

  /* ── Left panel ─────────────────────────────────────────────── */
  .lr-left {
    flex: 1;
    position: relative;
    overflow: hidden;
    display: none;
  }
  @media (min-width: 960px) { .lr-left { display: block; } }

  .lr-bg {
    position: absolute; inset: 0;
    background-image: url(${loginBgSrc});
    background-size: cover;
    background-position: center right;
    transform: scale(1.04);
    transition: transform 18s ease;
  }
  .lr-bg:hover { transform: scale(1); }

  /* Dark gradient overlays */
  .lr-overlay {
    position: absolute; inset: 0;
    background:
      linear-gradient(to right,  rgba(7,9,15,0.55) 0%, transparent 60%),
      linear-gradient(to top,    rgba(7,9,15,0.72) 0%, transparent 50%),
      linear-gradient(to bottom, rgba(7,9,15,0.30) 0%, transparent 35%);
  }

  /* Tagline bottom-left */
  .lr-caption {
    position: absolute;
    bottom: 44px; left: 44px; right: 44px;
  }
  .lr-caption-title {
    font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    font-size: clamp(22px, 2.4vw, 34px);
    font-weight: 300;
    color: #fff;
    line-height: 1.25;
    letter-spacing: -0.3px;
    margin-bottom: 10px;
    text-shadow: 0 2px 24px rgba(0,0,0,0.4);
  }
  .lr-caption-title strong { font-weight: 700; color: #22c9a5; }
  .lr-caption-sub {
    font-size: 13px;
    color: rgba(255,255,255,0.38);
    line-height: 1.6;
    max-width: 360px;
  }

  /* Feature pills */
  .lr-pills {
    display: flex; gap: 8px; flex-wrap: wrap; margin-top: 18px;
  }
  .lr-pill {
    display: flex; align-items: center; gap: 5px;
    background: rgba(255,255,255,0.06);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 999px;
    padding: 5px 12px;
    font-size: 11px; color: rgba(255,255,255,0.5);
    backdrop-filter: blur(8px);
  }
  .lr-pill-dot {
    width: 5px; height: 5px; border-radius: 50%;
    background: #22c9a5; flex-shrink: 0;
  }

  /* ── Right panel ─────────────────────────────────────────────── */
  .lr-right {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 100vh;
    min-height: 100dvh;
    overflow: hidden;
    padding: 32px 24px;
    position: relative;
    background: #07090f;
  }
  @media (min-width: 960px) {
    .lr-right {
      width: 480px;
      flex-shrink: 0;
      border-left: 1px solid rgba(255,255,255,0.055);
    }
  }
  @media (min-width: 1280px) { .lr-right { width: 520px; } }

  /* Subtle teal glow top-right */
  .lr-right::before {
    content: '';
    position: absolute;
    top: -120px; right: -80px;
    width: 400px; height: 400px;
    background: radial-gradient(circle, rgba(34,201,165,0.07) 0%, transparent 65%);
    pointer-events: none;
  }

  .lr-form-wrap {
    width: 100%; max-width: 380px;
    position: relative; z-index: 1;
  }

  /* ── Logo ── */
  .lr-logo {
    display: flex; align-items: center; gap: 12px;
    margin-bottom: 40px;
  }
  .lr-logo img {
    height: 100px; width: auto; object-fit: contain;
  }
  .lr-logo-badge {
    display: flex; align-items: center; gap: 6px;
    margin-left: auto;
    background: rgba(34,201,165,0.08);
    border: 1px solid rgba(34,201,165,0.2);
    border-radius: 999px;
    padding: 4px 10px;
    font-size: 11px; font-weight: 500;
    color: rgba(34,201,165,0.8);
  }
  .lr-logo-badge-dot {
    width: 5px; height: 5px; border-radius: 50%;
    background: #22c9a5;
    animation: lrBadgePulse 2s ease-in-out infinite;
  }
  @keyframes lrBadgePulse {
    0%,100% { opacity: 1; }
    50%      { opacity: 0.35; }
  }

  /* ── Heading ── */
  .lr-heading {
    font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    font-size: 28px; font-weight: 300;
    color: #eef0f6;
    line-height: 1.2;
    letter-spacing: -0.3px;
    margin-bottom: 6px;
  }
  .lr-heading strong { font-weight: 700; }
  .lr-subheading {
    font-size: 13.5px; color: rgba(255,255,255,0.3);
    margin-bottom: 28px; line-height: 1.5;
  }

  /* ── Divider ── */
  .lr-divider {
    height: 1px;
    background: linear-gradient(to right, rgba(255,255,255,0.07), rgba(255,255,255,0.02));
    margin: 20px 0;
  }

  /* ── Floating input ── */
  .fi-wrap { position: relative; margin-bottom: 12px; }
  .fi-input {
    width: 100%;
    background: rgba(255,255,255,0.032);
    border: 1px solid rgba(255,255,255,0.075);
    border-radius: 12px;
    padding: 20px 14px 7px;
    color: #eef0f6;
    font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    font-size: 14.5px;
    outline: none;
    transition: border-color 0.18s, background 0.18s, box-shadow 0.18s;
    -webkit-appearance: none;
  }
  .fi-input:focus {
    border-color: rgba(34,201,165,0.4);
    background: rgba(34,201,165,0.04);
    box-shadow: 0 0 0 3px rgba(34,201,165,0.07);
  }
  .fi-input.has-right { padding-right: 44px; }
  .fi-label {
    position: absolute;
    left: 14px;
    pointer-events: none;
    font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    transition: all 0.18s cubic-bezier(0.4,0,0.2,1);
    color: rgba(255,255,255,0.28);
  }
  .fi-label.up {
    top: 7px; font-size: 10px;
    letter-spacing: 0.5px; text-transform: uppercase; font-weight: 500;
  }
  .fi-label.down { top: 50%; transform: translateY(-50%); font-size: 13.5px; }
  .fi-label.focused { color: rgba(34,201,165,0.8); }
  .fi-right {
    position: absolute; right: 12px;
    top: 50%; transform: translateY(-50%);
  }
  .fi-hint {
    font-size: 11px; color: rgba(255,255,255,0.2);
    padding-left: 2px; margin-top: 4px; margin-bottom: 8px;
    font-style: italic;
  }

  /* ── Error ── */
  .lr-error {
    background: rgba(239,68,68,0.07);
    border: 1px solid rgba(239,68,68,0.18);
    border-radius: 10px;
    padding: 10px 14px;
    font-size: 13px; color: #fc8686;
    margin-bottom: 14px; line-height: 1.45;
  }

  /* ── Submit button ── */
  .lr-btn-submit {
    width: 100%; padding: 13.5px;
    background: linear-gradient(135deg, #22c9a5 0%, #17b08e 100%);
    border: none; border-radius: 12px;
    color: #07090f;
    font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    font-size: 14.5px; font-weight: 600;
    cursor: pointer;
    display: flex; align-items: center; justify-content: center; gap: 8px;
    letter-spacing: 0.1px;
    position: relative; overflow: hidden;
    transition: transform 0.15s, box-shadow 0.2s, opacity 0.2s;
  }
  .lr-btn-submit:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 10px 30px rgba(34,201,165,0.25);
  }
  .lr-btn-submit:active:not(:disabled) { transform: translateY(0); }
  .lr-btn-submit:disabled { opacity: 0.55; cursor: not-allowed; }
  .lr-btn-submit::after {
    content: ''; position: absolute; inset: 0;
    background: linear-gradient(105deg, transparent 38%, rgba(255,255,255,0.2) 52%, transparent 68%);
    transform: translateX(-120%); transition: transform 0.6s ease;
  }
  .lr-btn-submit:hover::after { transform: translateX(120%); }

  /* ── Spinner ── */
  .lr-spinner {
    width: 18px; height: 18px;
    border: 2.5px solid rgba(7,9,15,0.2);
    border-top-color: #07090f; border-radius: 50%;
    animation: lrSpin 0.7s linear infinite;
  }
  @keyframes lrSpin { to { transform: rotate(360deg); } }

  /* ── Eye button ── */
  .lr-eye {
    background: none; border: none; padding: 4px; cursor: pointer;
    color: rgba(255,255,255,0.22); display: flex; align-items: center;
    transition: color 0.15s;
  }
  .lr-eye:hover { color: rgba(255,255,255,0.5); }

  /* ── API footer ── */
  .lr-api-footer {
    margin-top: 20px;
    display: flex; align-items: center; gap: 7px;
    padding: 8px 12px;
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.05);
    border-radius: 9px;
    color: rgba(255,255,255,0.16);
    font-size: 11px;
    font-family: 'SF Mono','Fira Code','Consolas', monospace;
    overflow: hidden;
  }
  .lr-api-footer span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

  /* ── Selector screen ── */
  .lr-user-chip {
    display: inline-flex; align-items: center; gap: 8px;
    background: rgba(34,201,165,0.07);
    border: 1px solid rgba(34,201,165,0.16);
    border-radius: 999px; padding: 5px 14px 5px 5px;
    margin-bottom: 24px;
  }
  .lr-avatar {
    width: 26px; height: 26px;
    background: linear-gradient(135deg, #22c9a5, #17b08e);
    border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-size: 11px; font-weight: 700; color: #07090f;
    font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  }
  .lr-chip-text { font-size: 12.5px; color: rgba(34,201,165,0.8); font-weight: 500; }

  /* Mode cards */
  .lr-mode-card {
    display: flex; align-items: center; gap: 14px;
    width: 100%; padding: 15px 16px;
    background: rgba(255,255,255,0.025);
    border: 1px solid rgba(255,255,255,0.065);
    border-radius: 14px;
    cursor: pointer; text-align: left; margin-bottom: 10px;
    transition: all 0.2s cubic-bezier(0.4,0,0.2,1);
    outline: none;
    position: relative; overflow: hidden;
  }
  .lr-mode-card::before {
    content: ''; position: absolute;
    left: 0; top: 0; bottom: 0; width: 3px;
    background: transparent;
    transition: background 0.2s;
    border-radius: 14px 0 0 14px;
  }
  .lr-mode-card:hover {
    background: rgba(34,201,165,0.04);
    border-color: rgba(34,201,165,0.25);
    transform: translateX(4px);
  }
  .lr-mode-card:hover::before { background: #22c9a5; }
  .lr-mode-icon {
    width: 44px; height: 44px; border-radius: 11px;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    transition: background 0.2s;
  }
  .lr-mode-title {
    font-size: 14px; font-weight: 600; color: #eef0f6;
    margin-bottom: 3px; font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  }
  .lr-mode-desc { font-size: 12px; color: rgba(255,255,255,0.3); line-height: 1.4; }
  .lr-mode-chevron {
    margin-left: auto; flex-shrink: 0;
    color: rgba(255,255,255,0.18);
    transition: all 0.2s ease;
  }
  .lr-mode-card:hover .lr-mode-chevron {
    color: #22c9a5; transform: translateX(3px);
  }

  /* Ghost back */
  .lr-btn-back {
    background: none; border: none;
    color: rgba(255,255,255,0.25);
    font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; font-size: 13px;
    cursor: pointer; display: flex; align-items: center; gap: 5px;
    padding: 8px 0; margin-top: 4px; transition: color 0.15s;
  }
  .lr-btn-back:hover { color: rgba(255,255,255,0.5); }

  /* ── Fade-up animation ── */
  .fade-up { animation: lrFadeUp 0.32s cubic-bezier(0.4,0,0.2,1) both; }
  @keyframes lrFadeUp {
    from { opacity: 0; transform: translateY(8px); }
    to   { opacity: 1; transform: translateY(0); }
  }
`;

/* ─── FloatingInput ───────────────────────────────────────────── */
type FloatingInputProps = {
  label: string;
  type?: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  rightSlot?: ReactNode;
  hint?: string;
};

function FloatingInput({ label, type = "text", value, onChange, rightSlot, hint }: FloatingInputProps) {
  const [focused, setFocused] = useState(false);
  const lifted = focused || value.length > 0;
  return (
    <>
      <div className="fi-wrap">
        <input
          className={`fi-input${rightSlot ? " has-right" : ""}`}
          type={type}
          value={value}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder=""
          autoComplete="off"
        />
        <label className={`fi-label ${lifted ? "up" : "down"}${focused && lifted ? " focused" : ""}`}>
          {label}
        </label>
        {rightSlot && <div className="fi-right">{rightSlot}</div>}
      </div>
      {hint && <p className="fi-hint">{hint}</p>}
    </>
  );
}

/* ─── ModeCard ────────────────────────────────────────────────── */
type ModeCardProps = {
  icon: typeof ScanLine;
  iconBg: string;
  iconColor: string;
  title: string;
  desc: string;
  onClick: () => void;
};

function ModeCard({ icon: Icon, iconBg, iconColor, title, desc, onClick }: ModeCardProps) {
  return (
    <button type="button" className="lr-mode-card" onClick={onClick}>
      <div className="lr-mode-icon" style={{ background: iconBg, color: iconColor }}>
        <Icon size={20} />
      </div>
      <div>
        <div className="lr-mode-title">{title}</div>
        <div className="lr-mode-desc">{desc}</div>
      </div>
      <ChevronRight size={16} className="lr-mode-chevron" />
    </button>
  );
}

/* ─── LoginScreen ─────────────────────────────────────────────── */
export function LoginScreen() {
  const setSession = useAuthStore((state) => state.setSession);
  const [view, setView] = useState("login");
  const [pendingSession, setPendingSession] = useState<LoginResponse | null>(null);
  const [tenantSlug, setTenantSlug] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const login = useMutation({
    mutationFn: api.login,
    onMutate: () => { setPendingSession(null); },
    onSuccess: (session) => {
      const hasAdminAccess = session.user.roles.some((r) => adminRoles.has(r));
      if (hasAdminAccess) { setPendingSession(session); setView("selecting"); return; }
      setSession(session.accessToken, session.user, "terminal");
    },
    onError: () => { setPendingSession(null); },
  });

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    login.mutate({ tenantSlug, email, password });
  }

  function enterTerminal() {
    if (!pendingSession) return;
    setSession(pendingSession.accessToken, pendingSession.user, "terminal");
  }

  function enterAdmin() {
    if (!pendingSession) return;
    setSession(pendingSession.accessToken, pendingSession.user, "admin");
  }

  function returnToLogin() {
    setPendingSession(null);
    setView("login");
  }

  const userInitial = pendingSession?.user.fullName?.charAt(0).toUpperCase() ?? "U";

  return (
    <>
      <style>{STYLES}</style>
      <div className="lr-root">

        {/* ── Left: brand panel ── */}
        <aside className="lr-left" aria-hidden="true">
          <div className="lr-bg" />
          <div className="lr-overlay" />
          <div className="lr-caption">
            <p className="lr-caption-title">
              Todo tu negocio,<br />
              <strong>en un solo cubo.</strong>
            </p>
            <p className="lr-caption-sub">
              Gestiona ventas, inventario y reportes desde una plataforma unificada diseñada para crecer contigo.
            </p>
            <div className="lr-pills">
              {["Terminal POS", "Panel Admin", "Reportes", "Multi-sucursal"].map((t) => (
                <span key={t} className="lr-pill">
                  <span className="lr-pill-dot" />
                  {t}
                </span>
              ))}
            </div>
          </div>
        </aside>

        {/* ── Right: form panel ── */}
        <main className="lr-right">
          <div className="lr-form-wrap">

            {/* Logo */}
            <div className="lr-logo">
              <img src={logoSrc} alt="KUBO" />
              <div className="lr-logo-badge">
                <span className="lr-logo-badge-dot" />
                En línea
              </div>
            </div>

            {/* ── Login form ── */}
            {view === "login" && (
              <div className="fade-up" key="login">
                <h1 className="lr-heading">
                  Bienvenido<br /><strong>de vuelta</strong>
                </h1>
                <p className="lr-subheading">Accede con las credenciales de tu sucursal</p>

                <form onSubmit={handleSubmit} noValidate>
                  <FloatingInput
                    label="Sucursal (tenant)"
                    value={tenantSlug}
                    onChange={(e) => setTenantSlug(e.target.value)}
                    hint="Identificador único de tu sucursal"
                  />
                  <FloatingInput
                    label="Correo electrónico"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <FloatingInput
                    label="Contraseña"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    rightSlot={
                      <button
                        type="button"
                        className="lr-eye"
                        onClick={() => setShowPassword((v) => !v)}
                        tabIndex={-1}
                        aria-label={showPassword ? "Ocultar" : "Mostrar"}
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    }
                  />

                  {login.error && (
                    <div className="lr-error" role="alert">
                      {login.error instanceof ApiError
                        ? login.error.message
                        : "No se pudo iniciar sesión. Verifica tus datos e intenta de nuevo."}
                    </div>
                  )}

                  <button type="submit" className="lr-btn-submit" disabled={login.isPending}>
                    {login.isPending
                      ? <span className="lr-spinner" aria-hidden="true" />
                      : <><LogIn size={16} aria-hidden="true" /> Entrar</>}
                  </button>
                </form>

                <div className="lr-api-footer">
                  <Server size={11} aria-hidden="true" />
                  <span>{API_BASE_URL}</span>
                </div>
              </div>
            )}

            {/* ── Access selector ── */}
            {view === "selecting" && (
              <div className="fade-up" key="selecting">
                <div className="lr-user-chip">
                  <div className="lr-avatar">{userInitial}</div>
                  <span className="lr-chip-text">
                    {pendingSession?.user.fullName} · {tenantSlug}
                  </span>
                </div>

                <h2 className="lr-heading" style={{ fontSize: "24px" }}>
                  Elige tu<br /><strong>espacio de trabajo</strong>
                </h2>
                <p className="lr-subheading">Esta cuenta tiene acceso a más de una herramienta.</p>

                <div className="lr-divider" />

                <ModeCard
                  icon={ScanLine}
                  iconBg="rgba(255,255,255,0.07)"
                  iconColor="rgba(255,255,255,0.75)"
                  title="Terminal POS"
                  desc="Vender, cobrar e imprimir comprobantes."
                  onClick={enterTerminal}
                />
                <ModeCard
                  icon={LayoutDashboard}
                  iconBg="rgba(34,201,165,0.1)"
                  iconColor="#22c9a5"
                  title="Panel Administrativo"
                  desc="Gestionar operación, inventario y reportes."
                  onClick={enterAdmin}
                />

                <button type="button" className="lr-btn-back" onClick={returnToLogin}>
                  <ArrowLeft size={13} aria-hidden="true" />
                  Usar otra cuenta
                </button>
              </div>
            )}

          </div>
        </main>
      </div>
    </>
  );
}

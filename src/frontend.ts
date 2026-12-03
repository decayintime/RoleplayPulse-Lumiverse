/**
 * Roleplay Pulse — Lumiverse Spindle Frontend
 *
 * Compact draggable floating mini-pill + glassmorphic analytics dashboard
 * with Today/Streak KPIs, Tokens Today (In/Out), Activity Chart, Words Split,
 * Top Characters, Top Personas (Sona Leaderboard), and Models Used.
 */

const PULSE_ICON_SVG =
  '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M3 12h4l2.5-7 5 14 2.5-7H21"/>' +
  '</svg>';

const CLOSE_SVG =
  '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">' +
  '<path d="M18 6 6 18M6 6l12 12"/>' +
  '</svg>';

const REFRESH_SVG =
  '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M21 12a9 9 0 1 1-2.64-6.36"/>' +
  '<path d="M21 3v6h-6"/>' +
  '</svg>';

const STYLE_CSS = `
/* ---------- Floating Draggable Mini-Pill ---------- */
#rpp_pill {
  position: fixed !important;
  z-index: 3500 !important;
  display: inline-flex !important;
  align-items: center !important;
  gap: 5px !important;
  height: 26px !important;
  padding: 0 9px 0 7px !important;
  border-radius: 999px !important;
  background: rgba(14, 14, 20, 0.82) !important;
  backdrop-filter: blur(14px) saturate(150%) !important;
  -webkit-backdrop-filter: blur(14px) saturate(150%) !important;
  border: 1px solid rgba(255, 255, 255, 0.13) !important;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.42), 0 0 0 1px rgba(129, 140, 248, 0.14) inset !important;
  color: #f4f4f8 !important;
  font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif !important;
  font-size: 11px !important;
  font-weight: 700 !important;
  letter-spacing: -0.01em !important;
  font-variant-numeric: tabular-nums !important;
  cursor: pointer !important;
  user-select: none !important;
  -webkit-user-select: none !important;
  touch-action: none !important;
  transition: transform 0.15s ease, opacity 0.2s ease !important;
}
#rpp_pill[hidden] { display: none !important; }
#rpp_pill:active { transform: scale(0.95) !important; }
#rpp_pill .rpp-dot {
  width: 6px !important;
  height: 6px !important;
  border-radius: 50% !important;
  background: #4ade80 !important;
  box-shadow: 0 0 7px rgba(74, 222, 128, 0.8) !important;
  flex: none !important;
  animation: rpp-pulse-dot 2.4s ease-in-out infinite !important;
}
#rpp_pill .rpp-unit {
  opacity: 0.58 !important;
  font-weight: 600 !important;
  margin-left: 1px !important;
}
#rpp_pill .rpp-sep {
  opacity: 0.28 !important;
  font-weight: 400 !important;
}
#rpp_pill .rpp-pill-streak {
  background: linear-gradient(135deg, #a5b4fc, #f472b6) !important;
  -webkit-background-clip: text !important;
  background-clip: text !important;
  color: transparent !important;
}
@keyframes rpp-pulse-dot {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.5; transform: scale(0.82); }
}

/* ---------- Fullscreen Glassmorphic Overlay / Sheet ---------- */
#rpp_overlay {
  position: fixed !important;
  inset: 0 !important;
  z-index: 41000 !important;
  background: rgba(5, 5, 10, 0.68) !important;
  backdrop-filter: blur(12px) !important;
  -webkit-backdrop-filter: blur(12px) !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  padding: 16px !important;
  font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif !important;
  color: #f4f4f8 !important;
  font-variant-numeric: tabular-nums !important;
  box-sizing: border-box !important;
  animation: rpp-fade 0.18s ease !important;
}
#rpp_overlay[hidden] { display: none !important; }
#rpp_overlay *, #rpp_overlay *::before, #rpp_overlay *::after {
  box-sizing: border-box !important;
  margin: 0;
  padding: 0;
}
@keyframes rpp-fade {
  from { opacity: 0; }
  to { opacity: 1; }
}

#rpp_overlay .rpp-sheet {
  width: 100% !important;
  max-width: 420px !important;
  max-height: 88dvh !important;
  display: flex !important;
  flex-direction: column !important;
  border-radius: 24px !important;
  background: linear-gradient(180deg, #161621 0%, #0e0e15 100%) !important;
  border: 1px solid rgba(255, 255, 255, 0.11) !important;
  box-shadow: 0 24px 70px rgba(0, 0, 0, 0.65) !important;
  overflow: hidden !important;
  animation: rpp-rise 0.24s cubic-bezier(0.22, 1, 0.36, 1) !important;
}
@keyframes rpp-rise {
  from { opacity: 0; transform: translateY(18px) scale(0.97); }
  to { opacity: 1; transform: none; }
}

@media (max-width: 600px) {
  #rpp_overlay {
    align-items: flex-end !important;
    padding: 0 !important;
  }
  #rpp_overlay .rpp-sheet {
    max-width: 100% !important;
    max-height: 90dvh !important;
    border-radius: 24px 24px 0 0 !important;
    border-bottom: 0 !important;
    padding-bottom: env(safe-area-inset-bottom, 0px) !important;
  }
}

#rpp_overlay .rpp-topbar {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  padding: 16px 18px 12px !important;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07) !important;
  flex: none !important;
}
#rpp_overlay .rpp-brand {
  display: flex !important;
  align-items: center !important;
  gap: 8px !important;
}
#rpp_overlay .rpp-brand-dot {
  width: 9px !important;
  height: 9px !important;
  border-radius: 50% !important;
  background: linear-gradient(135deg, #818cf8, #f472b6) !important;
  box-shadow: 0 0 12px rgba(129, 140, 248, 0.7) !important;
}
#rpp_overlay .rpp-brand h2 {
  font-size: 16px !important;
  font-weight: 800 !important;
  letter-spacing: -0.02em !important;
  color: #fff !important;
}
#rpp_overlay .rpp-top-actions {
  display: flex !important;
  align-items: center !important;
  gap: 8px !important;
}

#rpp_overlay .rpp-icon-btn {
  width: 32px !important;
  height: 32px !important;
  border-radius: 999px !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
  background: rgba(255, 255, 255, 0.05) !important;
  color: #e4e4ec !important;
  display: grid !important;
  place-items: center !important;
  cursor: pointer !important;
  transition: background 0.15s ease !important;
}
#rpp_overlay .rpp-icon-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.12) !important;
}
#rpp_overlay .rpp-icon-btn:disabled {
  opacity: 0.5 !important;
  cursor: wait !important;
}
#rpp_overlay .rpp-icon-btn.spin svg {
  animation: rpp-spin 0.8s linear infinite !important;
}
@keyframes rpp-spin { to { transform: rotate(360deg); } }

#rpp_overlay .rpp-body {
  padding: 14px 16px 20px !important;
  overflow-y: auto !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 12px !important;
  -webkit-overflow-scrolling: touch !important;
}

/* Segmented Control */
#rpp_overlay .rpp-seg {
  display: grid !important;
  grid-template-columns: 1fr 1fr !important;
  padding: 3px !important;
  border-radius: 12px !important;
  background: rgba(255, 255, 255, 0.05) !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
}
#rpp_overlay .rpp-seg button {
  border: 0 !important;
  background: transparent !important;
  color: rgba(255, 255, 255, 0.58) !important;
  font-size: 12.5px !important;
  font-weight: 700 !important;
  padding: 8px 12px !important;
  border-radius: 9px !important;
  cursor: pointer !important;
  transition: all 0.18s ease !important;
}
#rpp_overlay .rpp-seg button.on {
  background: linear-gradient(135deg, rgba(129, 140, 248, 0.28), rgba(244, 114, 182, 0.24)) !important;
  color: #fff !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3) !important;
}

/* Cards */
#rpp_overlay .rpp-card {
  background: rgba(255, 255, 255, 0.04) !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
  border-radius: 16px !important;
  padding: 14px !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 11px !important;
}
#rpp_overlay .rpp-card-head {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 8px !important;
}
#rpp_overlay .rpp-label {
  font-size: 11px !important;
  font-weight: 700 !important;
  letter-spacing: 0.08em !important;
  text-transform: uppercase !important;
  color: rgba(255, 255, 255, 0.52) !important;
}
#rpp_overlay .rpp-sub {
  font-size: 11.5px !important;
  color: rgba(255, 255, 255, 0.5) !important;
}
#rpp_overlay .rpp-strong {
  font-size: 14px !important;
  font-weight: 800 !important;
  color: #fff !important;
}
#rpp_overlay .rpp-pill {
  font-size: 11px !important;
  font-weight: 600 !important;
  padding: 3px 9px !important;
  border-radius: 999px !important;
  background: rgba(255, 255, 255, 0.07) !important;
  border: 1px solid rgba(255, 255, 255, 0.09) !important;
  color: rgba(255, 255, 255, 0.82) !important;
}

/* KPI Grid */
#rpp_overlay .rpp-kpi-grid {
  display: grid !important;
  grid-template-columns: 1fr 1fr !important;
  gap: 10px !important;
}
#rpp_overlay .rpp-kpi {
  gap: 4px !important;
  padding: 14px 15px !important;
}
#rpp_overlay .rpp-kpi-accent {
  background: linear-gradient(145deg, rgba(129, 140, 248, 0.16) 0%, rgba(244, 114, 182, 0.1) 100%) !important;
  border-color: rgba(165, 180, 252, 0.28) !important;
}
#rpp_overlay .rpp-val {
  font-size: 30px !important;
  font-weight: 800 !important;
  letter-spacing: -0.04em !important;
  line-height: 1.05 !important;
  color: #fff !important;
  display: flex !important;
  align-items: baseline !important;
  gap: 5px !important;
}
#rpp_overlay .rpp-val small {
  font-size: 13px !important;
  font-weight: 600 !important;
  color: rgba(255, 255, 255, 0.65) !important;
  letter-spacing: 0 !important;
}

/* Tokens Today Grid */
#rpp_overlay .rpp-tok-grid {
  display: grid !important;
  grid-template-columns: 1fr 1fr !important;
  gap: 8px !important;
}
#rpp_overlay .rpp-tok-box {
  background: rgba(255, 255, 255, 0.035) !important;
  border: 1px solid rgba(255, 255, 255, 0.07) !important;
  border-radius: 12px !important;
  padding: 10px 12px !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 3px !important;
}
#rpp_overlay .rpp-tok-tag {
  font-size: 10.5px !important;
  font-weight: 700 !important;
  letter-spacing: 0.05em !important;
  text-transform: uppercase !important;
  color: rgba(255, 255, 255, 0.52) !important;
}
#rpp_overlay .rpp-tok-tag.in  { color: #a5b4fc !important; }
#rpp_overlay .rpp-tok-tag.out { color: #f9a8d4 !important; }
#rpp_overlay .rpp-tok-num {
  font-size: 20px !important;
  font-weight: 800 !important;
  letter-spacing: -0.03em !important;
  color: #fff !important;
  line-height: 1.1 !important;
}
#rpp_overlay .rpp-badge-top {
  font-size: 10px !important;
  font-weight: 800 !important;
  letter-spacing: 0.06em !important;
  text-transform: uppercase !important;
  padding: 2px 7px !important;
  border-radius: 999px !important;
  background: linear-gradient(135deg, rgba(129, 140, 248, 0.25), rgba(244, 114, 182, 0.25)) !important;
  border: 1px solid rgba(244, 114, 182, 0.35) !important;
  color: #fbcfe8 !important;
  margin-left: 6px !important;
  flex: none !important;
}

/* Activity Bar Chart */
#rpp_overlay .rpp-chart {
  display: flex !important;
  align-items: flex-end !important;
  gap: 8px !important;
  height: 104px !important;
  padding-top: 6px !important;
}
#rpp_overlay .rpp-chart.dense {
  gap: 3px !important;
  height: 82px !important;
}
#rpp_overlay .rpp-bar-col {
  flex: 1 !important;
  height: 100% !important;
  display: flex !important;
  flex-direction: column !important;
  align-items: center !important;
  gap: 6px !important;
  min-width: 0 !important;
}
#rpp_overlay .rpp-bar-wrap {
  flex: 1 !important;
  width: 100% !important;
  display: flex !important;
  align-items: flex-end !important;
}
#rpp_overlay .rpp-bar-wrap i {
  display: block !important;
  width: 100% !important;
  border-radius: 6px 6px 2px 2px !important;
  background: rgba(255, 255, 255, 0.1) !important;
  transition: height 0.35s cubic-bezier(0.22, 1, 0.36, 1) !important;
}
#rpp_overlay .rpp-chart.dense .rpp-bar-wrap i {
  border-radius: 3px 3px 1px 1px !important;
}
#rpp_overlay .rpp-bar-col:not(.zero) .rpp-bar-wrap i {
  background: rgba(129, 140, 248, 0.55) !important;
}
#rpp_overlay .rpp-bar-col.today .rpp-bar-wrap i {
  background: linear-gradient(180deg, #f472b6 0%, #818cf8 100%) !important;
  box-shadow: 0 0 14px rgba(244, 114, 182, 0.45) !important;
}
#rpp_overlay .rpp-bar-col span {
  font-size: 10.5px !important;
  font-weight: 700 !important;
  color: rgba(255, 255, 255, 0.48) !important;
  line-height: 1 !important;
}
#rpp_overlay .rpp-bar-col.today span {
  color: #f9a8d4 !important;
}

/* Word Split */
#rpp_overlay .rpp-split-bar {
  display: flex !important;
  height: 9px !important;
  border-radius: 999px !important;
  overflow: hidden !important;
  background: rgba(255, 255, 255, 0.08) !important;
  gap: 2px !important;
}
#rpp_overlay .rpp-split-bar i {
  display: block !important;
  height: 100% !important;
}
#rpp_overlay .rpp-split-bar i.you {
  background: linear-gradient(90deg, #818cf8, #f472b6) !important;
  border-radius: 999px 0 0 999px !important;
}
#rpp_overlay .rpp-split-bar i.bot {
  background: rgba(255, 255, 255, 0.25) !important;
  border-radius: 0 999px 999px 0 !important;
}
#rpp_overlay .rpp-split-leg {
  display: flex !important;
  justify-content: space-between !important;
  flex-wrap: wrap !important;
  gap: 6px !important;
  font-size: 12px !important;
  color: rgba(255, 255, 255, 0.78) !important;
}
#rpp_overlay .rpp-split-leg .dot {
  display: inline-block !important;
  width: 7px !important;
  height: 7px !important;
  border-radius: 50% !important;
  margin-right: 6px !important;
}
#rpp_overlay .rpp-split-leg .dot.you { background: #f472b6 !important; }
#rpp_overlay .rpp-split-leg .dot.bot { background: rgba(255, 255, 255, 0.35) !important; }

/* Character, Persona & Model Lists */
#rpp_overlay .rpp-list {
  display: flex !important;
  flex-direction: column !important;
  gap: 11px !important;
}
#rpp_overlay .rpp-char-row {
  display: flex !important;
  align-items: center !important;
  gap: 10px !important;
}
#rpp_overlay .rpp-rank {
  width: 16px !important;
  font-size: 11.5px !important;
  font-weight: 800 !important;
  color: rgba(255, 255, 255, 0.4) !important;
  text-align: center !important;
  flex: none !important;
}
#rpp_overlay .rpp-av {
  width: 40px !important;
  height: 40px !important;
  min-width: 40px !important;
  max-width: 40px !important;
  min-height: 40px !important;
  max-height: 40px !important;
  border-radius: 12px !important;
  object-fit: cover !important;
  object-position: center 15% !important;
  flex: none !important;
  border: 1px solid rgba(255, 255, 255, 0.14) !important;
  background: rgba(255, 255, 255, 0.08) !important;
  display: block !important;
}
#rpp_overlay .rpp-av-ph {
  display: grid !important;
  place-items: center !important;
  font-weight: 800 !important;
  font-size: 15px !important;
  color: rgba(255, 255, 255, 0.8) !important;
}
#rpp_overlay .rpp-char-meta {
  flex: 1 !important;
  min-width: 0 !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 5px !important;
}
#rpp_overlay .rpp-char-top {
  display: flex !important;
  justify-content: space-between !important;
  align-items: baseline !important;
  gap: 8px !important;
}
#rpp_overlay .rpp-char-name {
  font-weight: 700 !important;
  font-size: 13px !important;
  color: #fff !important;
  white-space: nowrap !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
}
#rpp_overlay .rpp-char-val {
  font-size: 12.5px !important;
  font-weight: 700 !important;
  color: rgba(255, 255, 255, 0.82) !important;
  flex: none !important;
}
#rpp_overlay .rpp-mini-track {
  height: 5px !important;
  border-radius: 999px !important;
  background: rgba(255, 255, 255, 0.09) !important;
  overflow: hidden !important;
}
#rpp_overlay .rpp-mini-track i {
  display: block !important;
  height: 100% !important;
  border-radius: 999px !important;
  background: linear-gradient(90deg, #818cf8, #f472b6) !important;
}

#rpp_overlay .rpp-model-row {
  display: flex !important;
  flex-direction: column !important;
  gap: 5px !important;
}
#rpp_overlay .rpp-model-info {
  display: flex !important;
  justify-content: space-between !important;
  align-items: center !important;
  gap: 8px !important;
}
#rpp_overlay .rpp-model-name {
  display: inline-flex !important;
  align-items: center !important;
  font-size: 12.5px !important;
  font-weight: 700 !important;
  color: #fff !important;
  white-space: nowrap !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
  min-width: 0 !important;
}
#rpp_overlay .rpp-model-sub {
  font-size: 11.5px !important;
  color: rgba(255, 255, 255, 0.55) !important;
  flex: none !important;
}

#rpp_overlay .rpp-empty {
  font-size: 12.5px !important;
  color: rgba(255, 255, 255, 0.5) !important;
}
#rpp_overlay .rpp-err {
  padding: 10px 12px !important;
  border-radius: 12px !important;
  background: rgba(251, 113, 133, 0.12) !important;
  border: 1px solid rgba(251, 113, 133, 0.35) !important;
  color: #fda4af !important;
  font-size: 12.5px !important;
}
#rpp_overlay .rpp-skel {
  height: 86px !important;
  border-radius: 16px !important;
  background: linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.09) 50%, rgba(255,255,255,0.04) 75%) !important;
  background-size: 200% 100% !important;
  animation: rpp-shimmer 1.3s infinite linear !important;
}
#rpp_overlay .rpp-skel-tall { height: 130px !important; }
@keyframes rpp-shimmer { to { background-position: -200% 0; } }

#rpp_overlay .rpp-foot {
  text-align: center !important;
  font-size: 11px !important;
  color: rgba(255, 255, 255, 0.4) !important;
  padding-top: 2px !important;
}
`;

const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] || c));

function compactNum(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M';
  if (n >= 10_000) return Math.round(n / 1000) + 'k';
  if (n >= 1_000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  return String(n);
}

function dayShortLabel(isoDate: string): string {
  const d = new Date(`${isoDate}T12:00:00`);
  return d.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 2);
}

function dayFullLabel(isoDate: string): string {
  const d = new Date(`${isoDate}T12:00:00`);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function formatHour(h: number): string {
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hr12 = h % 12 || 12;
  return `${hr12} ${suffix}`;
}

function timeAgo(ts: number): string {
  const diffSec = Math.max(0, Math.round((Date.now() - ts) / 1000));
  if (diffSec < 45) return 'just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return `${Math.floor(diffSec / 86400)}d ago`;
}

const POS_KEY = 'rpp_pill_pos_v1';
const HIDE_KEY = 'rpp_pill_hidden_v1';

export function setup(ctx: any) {
  document.getElementById('rpp_styles')?.remove();
  const styleEl = document.createElement('style');
  styleEl.id = 'rpp_styles';
  styleEl.textContent = STYLE_CSS;
  document.head.appendChild(styleEl);

  let seq = 0;
  const pending = new Map<string, { resolve: (v: any) => void; reject: (e: Error) => void }>();

  const unsubBackend = ctx.onBackendMessage((msg: any) => {
    if (!msg || msg.type !== 'pulse_res' || !msg.reqId) return;
    const entry = pending.get(msg.reqId);
    if (!entry) return;
    pending.delete(msg.reqId);
    if (msg.ok) entry.resolve(msg.data);
    else entry.reject(new Error(msg.error || 'Request failed'));
  });

  function rpc(type: string, payload: Record<string, unknown> = {}, timeoutMs = 45000): Promise<any> {
    const reqId = `rp_${Date.now()}_${++seq}`;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        pending.delete(reqId);
        reject(new Error(`Timeout on ${type}`));
      }, timeoutMs);
      pending.set(reqId, {
        resolve: (v) => { clearTimeout(timer); resolve(v); },
        reject: (e) => { clearTimeout(timer); reject(e); },
      });
      ctx.sendToBackend({ type, reqId, ...payload });
    });
  }

  // ---------- Floating Draggable Mini-Pill ----------
  document.getElementById('rpp_pill')?.remove();
  const pill = document.createElement('button');
  pill.id = 'rpp_pill';
  pill.type = 'button';
  pill.title = 'Open Roleplay Pulse';
  pill.innerHTML = `<i class="rpp-dot"></i><span>Pulse</span>`;
  let pillHidden = false;
  try { pillHidden = localStorage.getItem(HIDE_KEY) === '1'; } catch {}
  pill.hidden = pillHidden;
  document.body.appendChild(pill);

  let pillPos: { x: number; y: number } | null = null;
  try {
    const raw = localStorage.getItem(POS_KEY);
    if (raw) pillPos = JSON.parse(raw);
  } catch {}

  function placePill() {
    const w = pill.offsetWidth || 96;
    const h = pill.offsetHeight || 26;
    const x = pillPos ? pillPos.x : innerWidth - w - 12;
    const y = pillPos ? pillPos.y : Math.round(innerHeight * 0.46);
    pill.style.left = Math.max(8, Math.min(innerWidth - w - 8, x)) + 'px';
    pill.style.top = Math.max(8, Math.min(innerHeight - h - 8, y)) + 'px';
  }
  placePill();
  const onResize = () => placePill();
  window.addEventListener('resize', onResize);

  let drag: { dx: number; dy: number; x: number; y: number } | null = null;
  let moved = false;
  pill.addEventListener('pointerdown', (e) => {
    drag = { dx: e.clientX - pill.offsetLeft, dy: e.clientY - pill.offsetTop, x: e.clientX, y: e.clientY };
    moved = false;
    pill.setPointerCapture(e.pointerId);
  });
  pill.addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) moved = true;
    if (moved) {
      pillPos = { x: e.clientX - drag.dx, y: e.clientY - drag.dy };
      placePill();
    }
  });
  pill.addEventListener('pointerup', () => {
    if (drag && moved && pillPos) {
      try { localStorage.setItem(POS_KEY, JSON.stringify(pillPos)); } catch {}
    }
    drag = null;
  });
  pill.addEventListener('pointercancel', () => { drag = null; });
  pill.addEventListener('click', () => {
    if (!moved) openSheet();
  });

  // ---------- Glassmorphic Modal Sheet ----------
  document.getElementById('rpp_overlay')?.remove();
  const overlay = document.createElement('div');
  overlay.id = 'rpp_overlay';
  overlay.hidden = true;
  document.body.appendChild(overlay);

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeSheet();
  });

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && !overlay.hidden) closeSheet();
  };
  window.addEventListener('keydown', onKeyDown);

  // ---------- Companion Drawer Tab ----------
  const tab = ctx.ui.registerDrawerTab({
    id: 'roleplay_pulse',
    title: 'Roleplay Pulse',
    shortName: 'Pulse',
    headerTitle: 'Roleplay Pulse',
    description: 'Live 7-day & 30-day roleplay analytics, streaks, tokens, personas, and models',
    keywords: ['pulse', 'stats', 'analytics', 'streak', 'tokens', 'personas', 'models'],
    iconSvg: PULSE_ICON_SVG,
  });

  function renderDrawerTab() {
    tab.root.innerHTML = `
      <div style="padding:16px;display:flex;flex-direction:column;gap:12px;font-family:-apple-system,BlinkMacSystemFont,'Inter',sans-serif;">
        <div style="font-size:15px;font-weight:800;">Roleplay Pulse</div>
        <p style="margin:0;opacity:0.75;font-size:13px;line-height:1.45;">
          Tap the floating mini-pill anywhere on screen—or open your live 7D/30D analytics dashboard right here.
        </p>
        <button type="button" data-tab-act="open" style="padding:11px 16px;border-radius:999px;border:0;font-weight:800;font-size:13px;cursor:pointer;background:linear-gradient(135deg,#818cf8,#f472b6);color:#0f0f15;">
          Open Pulse Dashboard
        </button>
        <button type="button" data-tab-act="togglePill" style="padding:10px 14px;border-radius:999px;border:1px solid rgba(255,255,255,0.16);background:transparent;color:inherit;font-weight:600;font-size:12.5px;cursor:pointer;">
          ${pillHidden ? 'Show Floating Pill' : 'Hide Floating Pill'}
        </button>
      </div>
    `;
  }
  renderDrawerTab();

  tab.root.addEventListener('click', (e: MouseEvent) => {
    const btn = (e.target as HTMLElement)?.closest?.('[data-tab-act]') as HTMLElement | null;
    if (!btn) return;
    if (btn.dataset.tabAct === 'open') {
      openSheet();
    } else if (btn.dataset.tabAct === 'togglePill') {
      pillHidden = !pillHidden;
      pill.hidden = pillHidden;
      try { localStorage.setItem(HIDE_KEY, pillHidden ? '1' : '0'); } catch {}
      if (!pillHidden) placePill();
      renderDrawerTab();
    }
  });

  // ---------- State & Rendering ----------
  let activeWindow: 7 | 30 = 7;
  let data: any = null;
  let loading = false;
  let errorText = '';
  let lastAutoRefresh = 0;

  function updatePill() {
    if (data?.todayMsgs > 0) {
      tab.setBadge?.(data.todayMsgs > 99 ? '99+' : String(data.todayMsgs));
    } else {
      tab.setBadge?.(null);
    }

    if (!data) {
      pill.innerHTML = `<i class="rpp-dot"></i><span>Pulse</span>`;
    } else {
      pill.innerHTML = `
        <i class="rpp-dot"></i>
        <span>${data.todayMsgs}<span class="rpp-unit"> msg</span></span>
        <span class="rpp-sep">·</span>
        <span class="rpp-pill-streak">${data.streak}d</span>
      `;
    }
    placePill();
  }

  function renderSheet() {
    updatePill();
    if (overlay.hidden) return;

    const topbar = `
      <div class="rpp-topbar">
        <div class="rpp-brand">
          <i class="rpp-brand-dot"></i>
          <h2>Roleplay Pulse</h2>
        </div>
        <div class="rpp-top-actions">
          <button type="button" class="rpp-icon-btn${loading ? ' spin' : ''}" data-act="refresh" title="Refresh" ${loading ? 'disabled' : ''}>${REFRESH_SVG}</button>
          <button type="button" class="rpp-icon-btn" data-act="close" title="Close">${CLOSE_SVG}</button>
        </div>
      </div>
    `;

    const seg = `
      <div class="rpp-seg" role="tablist">
        <button type="button" class="${activeWindow === 7 ? 'on' : ''}" data-win="7">7 Days</button>
        <button type="button" class="${activeWindow === 30 ? 'on' : ''}" data-win="30">30 Days</button>
      </div>
    `;

    let bodyHtml = seg;

    if (errorText && !data) {
      bodyHtml += `<div class="rpp-err">${esc(errorText)}</div>`;
    } else if (!data) {
      bodyHtml += `
        <div class="rpp-kpi-grid">
          <div class="rpp-skel"></div>
          <div class="rpp-skel"></div>
        </div>
        <div class="rpp-skel rpp-skel-tall"></div>
        <div class="rpp-skel rpp-skel-tall"></div>
      `;
    } else {
      const daily = Array.isArray(data.daily) ? data.daily : [];
      const maxDay = Math.max(1, ...daily.map((d: any) => d.count));
      const userPct = data.totalWords > 0 ? Math.round((data.userWords / data.totalWords) * 100) : 0;
      const botPct = data.totalWords > 0 ? 100 - userPct : 0;
      const maxChar = Math.max(1, ...(data.topCharacters || []).map((c: any) => c.msgs));
      const maxPersona = Math.max(1, ...(data.topPersonas || []).map((p: any) => p.msgs));
      const totalModelReplies = Math.max(1, (data.topModels || []).reduce((s: number, m: any) => s + m.replies, 0));
      const tokToday = data.tokensToday || { in: 0, out: 0, total: 0, estimated: false };

      const chartBarsHtml = daily
        .map((d: any) => {
          const pct = d.count > 0 ? Math.max(10, Math.round((d.count / maxDay) * 100)) : 5;
          const lbl = activeWindow === 7 ? dayShortLabel(d.date) : '';
          return `
            <div class="rpp-bar-col${d.isToday ? ' today' : ''}${d.count === 0 ? ' zero' : ''}" title="${esc(`${dayFullLabel(d.date)}: ${d.count} msgs`)}">
              <div class="rpp-bar-wrap"><i style="height:${pct}%"></i></div>
              ${lbl ? `<span>${esc(lbl)}</span>` : ''}
            </div>
          `;
        })
        .join('');

      const charsHtml = (data.topCharacters || []).length
        ? data.topCharacters
            .map((c: any, idx: number) => {
              const avatar = c.imageId
                ? `<img class="rpp-av" src="/api/v1/images/${encodeURIComponent(c.imageId)}" alt="" loading="lazy" />`
                : `<div class="rpp-av rpp-av-ph">${esc(c.name.slice(0, 1).toUpperCase())}</div>`;
              const barW = Math.max(8, Math.round((c.msgs / maxChar) * 100));
              return `
                <div class="rpp-char-row">
                  <span class="rpp-rank">${idx + 1}</span>
                  ${avatar}
                  <div class="rpp-char-meta">
                    <div class="rpp-char-top">
                      <span class="rpp-char-name">${esc(c.name)}</span>
                      <span class="rpp-char-val">${c.msgs.toLocaleString()}</span>
                    </div>
                    <div class="rpp-mini-track"><i style="width:${barW}%"></i></div>
                  </div>
                </div>
              `;
            })
            .join('')
        : `<p class="rpp-empty">No character activity in the last ${activeWindow} days.</p>`;

      const personasHtml = (data.topPersonas || []).length
        ? data.topPersonas
            .map((p: any, idx: number) => {
              const avatar = p.imageId
                ? `<img class="rpp-av" src="/api/v1/images/${encodeURIComponent(p.imageId)}" alt="" loading="lazy" />`
                : `<div class="rpp-av rpp-av-ph">${esc(p.name.slice(0, 1).toUpperCase())}</div>`;
              const barW = Math.max(8, Math.round((p.msgs / maxPersona) * 100));
              return `
                <div class="rpp-char-row">
                  <span class="rpp-rank">${idx + 1}</span>
                  ${avatar}
                  <div class="rpp-char-meta">
                    <div class="rpp-char-top">
                      <span class="rpp-char-name">${esc(p.name)}</span>
                      <span class="rpp-char-val">${p.msgs.toLocaleString()}</span>
                    </div>
                    <div class="rpp-mini-track"><i style="width:${barW}%"></i></div>
                  </div>
                </div>
              `;
            })
            .join('')
        : `<p class="rpp-empty">No persona messages recorded in the last ${activeWindow} days.</p>`;

      const modelsHtml = (data.topModels || []).length
        ? data.topModels
            .map((m: any, idx: number) => {
              const share = Math.round((m.replies / totalModelReplies) * 100);
              return `
                <div class="rpp-model-row">
                  <div class="rpp-model-info">
                    <span class="rpp-model-name">${esc(m.name)}${idx === 0 ? `<span class="rpp-badge-top">Top</span>` : ''}</span>
                    <span class="rpp-model-sub">${m.replies} replies · ${share}%</span>
                  </div>
                  <div class="rpp-mini-track"><i style="width:${Math.max(8, share)}%"></i></div>
                </div>
              `;
            })
            .join('')
        : `<p class="rpp-empty">Model stats appear once replies are generated in this window.</p>`;

      bodyHtml += `
        ${errorText ? `<div class="rpp-err">${esc(errorText)}</div>` : ''}
        <div class="rpp-kpi-grid">
          <div class="rpp-card rpp-kpi">
            <span class="rpp-label">Today</span>
            <div class="rpp-val">${data.todayMsgs.toLocaleString()}</div>
            <span class="rpp-sub">${data.windowMsgs.toLocaleString()} in ${activeWindow}d</span>
          </div>
          <div class="rpp-card rpp-kpi rpp-kpi-accent">
            <span class="rpp-label">Streak</span>
            <div class="rpp-val">${data.streak}<small>${data.streak === 1 ? 'day' : 'days'}</small></div>
            <span class="rpp-sub">${data.activeToday ? 'Active today' : data.streak > 0 ? 'Write today' : 'Start a streak'}</span>
          </div>
        </div>

        <div class="rpp-card">
          <div class="rpp-card-head">
            <span class="rpp-label">Tokens Today</span>
            <span class="rpp-strong">${compactNum(tokToday.total)}${tokToday.estimated ? ' ~est' : ''}</span>
          </div>
          <div class="rpp-tok-grid">
            <div class="rpp-tok-box">
              <span class="rpp-tok-tag in">↓ In (Prompt)</span>
              <span class="rpp-tok-num">${compactNum(tokToday.in)}</span>
            </div>
            <div class="rpp-tok-box">
              <span class="rpp-tok-tag out">↑ Out (Replies)</span>
              <span class="rpp-tok-num">${compactNum(tokToday.out)}</span>
            </div>
          </div>
        </div>

        <div class="rpp-card">
          <div class="rpp-card-head">
            <span class="rpp-label">Activity</span>
            <span class="rpp-pill">${data.peakHour !== null ? `Peak ${formatHour(data.peakHour)}` : 'Quiet'} · ${data.nightPct}% night</span>
          </div>
          <div class="rpp-chart${activeWindow === 30 ? ' dense' : ''}">${chartBarsHtml}</div>
        </div>

        <div class="rpp-card">
          <div class="rpp-card-head">
            <span class="rpp-label">Words Written</span>
            <span class="rpp-strong">${compactNum(data.totalWords)}</span>
          </div>
          <div class="rpp-split-bar">
            <i class="you" style="width:${userPct}%"></i>
            <i class="bot" style="width:${botPct}%"></i>
          </div>
          <div class="rpp-split-leg">
            <span><b class="dot you"></b>You · ${compactNum(data.userWords)} (${userPct}%)</span>
            <span><b class="dot bot"></b>Bots · ${compactNum(data.botWords)} (${botPct}%)</span>
          </div>
        </div>

        <div class="rpp-card">
          <div class="rpp-card-head">
            <span class="rpp-label">Top Characters</span>
            <span class="rpp-sub">${activeWindow}d msgs</span>
          </div>
          <div class="rpp-list">${charsHtml}</div>
        </div>

        <div class="rpp-card">
          <div class="rpp-card-head">
            <span class="rpp-label">Top Personas</span>
            <span class="rpp-sub">${activeWindow}d msgs</span>
          </div>
          <div class="rpp-list">${personasHtml}</div>
        </div>

        <div class="rpp-card">
          <div class="rpp-card-head">
            <span class="rpp-label">Models Used</span>
            <span class="rpp-sub">Most used</span>
          </div>
          <div class="rpp-list">${modelsHtml}</div>
        </div>

        <div class="rpp-foot">
          Updated ${timeAgo(data.updatedAt)} · ${data.chatsScanned} recent chats
        </div>
      `;
    }

    overlay.innerHTML = `<div class="rpp-sheet">${topbar}<div class="rpp-body">${bodyHtml}</div></div>`;
  }

  function openSheet() {
    overlay.hidden = false;
    renderSheet();
    if (!data || Date.now() - (data.updatedAt || 0) > 60_000) {
      void load(false);
    }
  }

  function closeSheet() {
    overlay.hidden = true;
  }

  async function load(forceRefresh = false) {
    if (loading) return;
    errorText = '';
    const tzOffset = new Date().getTimezoneOffset();

    if (!data && !forceRefresh) {
      try {
        const cached = await rpc('pulse_cached', { days: activeWindow }, 10000);
        if (cached && cached.windowDays === activeWindow) {
          data = cached;
          renderSheet();
        }
      } catch {}
    }

    loading = true;
    renderSheet();
    try {
      const fresh = await rpc('pulse_refresh', { days: activeWindow, tzOffset }, 45000);
      if (fresh?.windowDays === activeWindow) {
        data = fresh;
      }
    } catch (err: any) {
      errorText = err?.message || String(err);
    } finally {
      loading = false;
      renderSheet();
    }
  }

  overlay.addEventListener('click', (e) => {
    const winBtn = (e.target as HTMLElement)?.closest?.('[data-win]') as HTMLElement | null;
    if (winBtn) {
      const next = Number(winBtn.dataset.win) === 30 ? 30 : 7;
      if (next !== activeWindow) {
        activeWindow = next;
        data = null;
        void load(false);
      }
      return;
    }

    const actBtn = (e.target as HTMLElement)?.closest?.('[data-act]') as HTMLElement | null;
    if (!actBtn) return;
    if (actBtn.dataset.act === 'close') closeSheet();
    else if (actBtn.dataset.act === 'refresh') void load(true);
  });

  const unsubs: Array<() => void> = [];
  if (typeof ctx.events?.on === 'function') {
    const u = ctx.events.on('GENERATION_ENDED', () => {
      if (Date.now() - lastAutoRefresh > 30_000) {
        lastAutoRefresh = Date.now();
        void load(true);
      }
    });
    if (typeof u === 'function') unsubs.push(u);
  }

  updatePill();
  void load(false);

  return () => {
    window.removeEventListener('resize', onResize);
    window.removeEventListener('keydown', onKeyDown);
    unsubBackend?.();
    for (const u of unsubs) u();
    for (const [, entry] of pending) entry.reject(new Error('Extension unloaded'));
    pending.clear();
    pill.remove();
    overlay.remove();
    styleEl.remove();
    tab.destroy?.();
  };
    }

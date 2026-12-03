/**
 * Roleplay Pulse — Lumiverse Spindle Frontend
 *
 * Registers a sleek, modern analytics Drawer Tab showing today's activity,
 * active daily streak, 7D/30D activity chart, word split, top characters,
 * and model usage.
 */

// @ts-ignore — Bun bundles .css with `{ type: 'text' }`
import styleCss from './style.css' with { type: 'text' };

const PULSE_ICON_SVG =
  '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M3 12h4l2.5-7 5 14 2.5-7H21"/>' +
  '</svg>';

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

export function setup(ctx: any) {
  if (typeof ctx.dom?.injectCSS === 'function') {
    ctx.dom.injectCSS(styleCss);
  } else {
    const el = document.createElement('style');
    el.id = 'rp_pulse_css';
    el.textContent = styleCss;
    document.head.appendChild(el);
  }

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

  const tab = ctx.ui.registerDrawerTab({
    id: 'roleplay_pulse',
    title: 'Roleplay Pulse',
    shortName: 'Pulse',
    headerTitle: 'Roleplay Pulse',
    description: 'Live 7-day & 30-day roleplay analytics, streaks, top characters, and models',
    keywords: ['pulse', 'stats', 'analytics', 'streak', 'weekly', 'monthly', 'activity'],
    iconSvg: PULSE_ICON_SVG,
  });

  const root = document.createElement('div');
  root.className = 'rpp';
  tab.root.appendChild(root);

  let activeWindow: 7 | 30 = 7;
  let data: any = null;
  let loading = false;
  let errorText = '';
  let lastAutoRefresh = 0;

  function render() {
    if (data?.todayMsgs > 0) {
      tab.setBadge?.(data.todayMsgs > 99 ? '99+' : String(data.todayMsgs));
    } else {
      tab.setBadge?.(null);
    }

    const headerHtml = `
      <div class="rpp-head">
        <div class="rpp-seg" role="tablist" aria-label="Timeframe">
          <button type="button" class="${activeWindow === 7 ? 'on' : ''}" data-win="7">7 Days</button>
          <button type="button" class="${activeWindow === 30 ? 'on' : ''}" data-win="30">30 Days</button>
        </div>
        <button type="button" class="rpp-icon-btn${loading ? ' spin' : ''}" data-act="refresh" title="Refresh stats" ${loading ? 'disabled' : ''}>
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 12a9 9 0 1 1-2.64-6.36"/>
            <path d="M21 3v6h-6"/>
          </svg>
        </button>
      </div>
    `;

    if (errorText && !data) {
      root.innerHTML = `${headerHtml}<div class="rpp-card rpp-err-box"><p>${esc(errorText)}</p></div>`;
      return;
    }

    if (!data) {
      root.innerHTML = `
        ${headerHtml}
        <div class="rpp-kpi-grid">
          <div class="rpp-skel"></div>
          <div class="rpp-skel"></div>
        </div>
        <div class="rpp-skel rpp-skel-tall"></div>
        <div class="rpp-skel rpp-skel-tall"></div>
      `;
      return;
    }

    const daily = Array.isArray(data.daily) ? data.daily : [];
    const maxDay = Math.max(1, ...daily.map((d: any) => d.count));
    const userPct = data.totalWords > 0 ? Math.round((data.userWords / data.totalWords) * 100) : 0;
    const botPct = data.totalWords > 0 ? 100 - userPct : 0;
    const maxChar = Math.max(1, ...(data.topCharacters || []).map((c: any) => c.msgs));
    const totalModelReplies = Math.max(1, (data.topModels || []).reduce((s: number, m: any) => s + m.replies, 0));

    const chartBarsHtml = daily
      .map((d: any) => {
        const pct = d.count > 0 ? Math.max(8, Math.round((d.count / maxDay) * 100)) : 3;
        const label = activeWindow === 7 ? dayShortLabel(d.date) : '';
        return `
          <div class="rpp-bar-col${d.isToday ? ' today' : ''}${d.count === 0 ? ' zero' : ''}" title="${esc(dayFullLabel(d.date))}: ${d.count} msgs">
            <div class="rpp-bar-wrap"><i style="height:${pct}%"></i></div>
            ${activeWindow === 7 ? `<span>${esc(label)}</span>` : ''}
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
            const barW = Math.max(6, Math.round((c.msgs / maxChar) * 100));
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

    const modelsHtml = (data.topModels || []).length
      ? data.topModels
          .map((m: any) => {
            const share = Math.round((m.replies / totalModelReplies) * 100);
            return `
              <div class="rpp-model-row">
                <div class="rpp-model-info">
                  <span class="rpp-model-name">${esc(m.name)}</span>
                  <span class="rpp-model-sub">${m.replies} replies · ${share}%</span>
                </div>
                <div class="rpp-mini-track"><i style="width:${Math.max(6, share)}%"></i></div>
              </div>
            `;
          })
          .join('')
      : `<p class="rpp-empty">Model data appears once replies are generated in this window.</p>`;

    root.innerHTML = `
      ${headerHtml}
      ${errorText ? `<div class="rpp-err-inline">${esc(errorText)}</div>` : ''}

      <div class="rpp-kpi-grid">
        <div class="rpp-card rpp-kpi">
          <span class="rpp-label">Today</span>
          <div class="rpp-val">${data.todayMsgs.toLocaleString()}</div>
          <span class="rpp-sub">${data.windowMsgs.toLocaleString()} in ${activeWindow}d</span>
        </div>
        <div class="rpp-card rpp-kpi rpp-kpi-accent">
          <span class="rpp-label">Streak</span>
          <div class="rpp-val">${data.streak}<small>${data.streak === 1 ? 'day' : 'days'}</small></div>
          <span class="rpp-sub">${data.activeToday ? 'Active today' : data.streak > 0 ? 'Write today to keep it' : 'Start a streak'}</span>
        </div>
      </div>

      <div class="rpp-card">
        <div class="rpp-card-head">
          <span class="rpp-label">Activity</span>
          <span class="rpp-pill">${data.peakHour !== null ? `Peak ${formatHour(data.peakHour)}` : 'Quiet'} · ${data.nightPct}% night</span>
        </div>
        <div class="rpp-chart${activeWindow === 30 ? ' dense' : ''}">
          ${chartBarsHtml}
        </div>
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
          <span class="rpp-label">Models Used</span>
          <span class="rpp-sub">Recent replies</span>
        </div>
        <div class="rpp-list">${modelsHtml}</div>
      </div>

      <div class="rpp-foot">
        Updated ${timeAgo(data.updatedAt)} · ${data.chatsScanned} recent chats
      </div>
    `;
  }

  async function load(forceRefresh = false) {
    if (loading) return;
    errorText = '';
    const tzOffset = new Date().getTimezoneOffset();

    // Show cached snapshot immediately if we don't have data yet
    if (!data && !forceRefresh) {
      try {
        const cached = await rpc('pulse_cached', { days: activeWindow }, 10000);
        if (cached && cached.windowDays === activeWindow) {
          data = cached;
          render();
        }
      } catch {
        // Ignore cache miss
      }
    }

    loading = true;
    render();
    try {
      const fresh = await rpc('pulse_refresh', { days: activeWindow, tzOffset }, 45000);
      if (fresh?.windowDays === activeWindow) {
        data = fresh;
      }
    } catch (err: any) {
      errorText = err?.message || String(err);
    } finally {
      loading = false;
      render();
    }
  }

  root.addEventListener('click', (e) => {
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

    const actBtn = (e.target as HTMLElement)?.closest?.('[data-act="refresh"]');
    if (actBtn) {
      void load(true);
    }
  });

  const unsubs: Array<() => void> = [];
  if (typeof ctx.events?.on === 'function') {
    const u = ctx.events.on('GENERATION_ENDED', () => {
      // Throttle background refreshes to at most once every 30s
      if (Date.now() - lastAutoRefresh > 30_000) {
        lastAutoRefresh = Date.now();
        void load(true);
      }
    });
    if (typeof u === 'function') unsubs.push(u);
  }

  const unsubActivate = tab.onActivate?.(() => {
    if (!data || Date.now() - (data.updatedAt || 0) > 60_000) {
      void load(false);
    }
  });
  if (typeof unsubActivate === 'function') unsubs.push(unsubActivate);

  render();
  void load(false);

  return () => {
    unsubBackend?.();
    for (const u of unsubs) u();
    for (const [, entry] of pending) entry.reject(new Error('Extension unloaded'));
    pending.clear();
    tab.destroy?.();
    ctx.dom?.cleanup?.();
    document.getElementById('rp_pulse_css')?.remove();
  };
}

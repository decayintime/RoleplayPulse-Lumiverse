/**
 * Roleplay Pulse — Lumiverse Spindle Backend
 *
 * Computes fast, rolling 7-day and 30-day roleplay analytics directly from
 * Lumiverse's chats, characters, and connection/breakdown metadata.
 *
 * Operator-scoped safe: explicitly forwards `userId` on every user-owned API
 * call and routes replies back to the requesting `frontendSessionId`.
 */

declare const spindle: any;

interface CharacterInfo {
  id: string;
  name: string;
  image_id: string | null;
}

interface PersonaInfo {
  id: string;
  name: string;
  image_id: string | null;
}

interface ConnectionInfo {
  id: string;
  name?: string;
  provider?: string;
  model?: string;
}

const WORD_RE = /[a-zа-яё0-9]+(?:['’-][a-zа-яё0-9]+)*/gi;

/**
 * Simple concurrency limiter so we never overwhelm the database or API.
 */
async function pool<T>(items: T[], concurrency: number, fn: (item: T) => Promise<void>) {
  let idx = 0;
  const workers = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (idx < items.length) {
      const i = idx++;
      await fn(items[i]);
    }
  });
  await Promise.all(workers);
}

/**
 * Normalize unix seconds, unix ms, or ISO strings into epoch milliseconds.
 */
function toMs(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value < 1e12 ? value * 1000 : value;
  }
  if (typeof value === 'string') {
    const s = value.trim();
    if (!s) return null;
    if (/^\d+$/.test(s)) {
      const n = Number(s);
      return n < 1e12 ? n * 1000 : n;
    }
    const parsed = Date.parse(s);
    return Number.isNaN(parsed) ? null : parsed;
  }
  return null;
}

/**
 * Paginate through any Lumiverse list({ limit, offset, userId? }) endpoint.
 */
async function listAll<T>(
  fn: (opts: Record<string, unknown>) => Promise<{ data?: T[]; total?: number }>,
  baseOpts: Record<string, unknown>,
): Promise<T[]> {
  const out: T[] = [];
  const limit = 200;
  let offset = 0;
  while (true) {
    const res = await fn({ ...baseOpts, limit, offset });
    const batch = Array.isArray(res?.data) ? res.data : [];
    out.push(...batch);
    const total = typeof res?.total === 'number' ? res.total : out.length;
    if (batch.length < limit || out.length >= total) break;
    offset += limit;
  }
  return out;
}

/**
 * Strip thinking blocks and HTML/XML tags before counting prose words.
 */
function countProseWords(raw: string): number {
  let t = String(raw || '');
  t = t.replace(/```[\s\S]*?```/g, ' ');
  t = t.replace(/<(?:think|thinking|reasoning|analysis|status|tracker|hud)\b[^>]*>[\s\S]*?<\/(?:think|thinking|reasoning|analysis|status|tracker|hud)\s*>/gi, ' ');
  t = t.replace(/<(?:think|thinking|reasoning)\b[^>]*>[\s\S]*$/i, ' ');
  t = t.replace(/<[^>]+>/g, ' ');
  return (t.match(WORD_RE) || []).length;
}

/**
 * Local YYYY-MM-DD key using the browser's timezone offset (in minutes).
 */
function localDayKey(ms: number, tzOffsetMin: number): string {
  const shifted = new Date(ms - tzOffsetMin * 60_000);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const d = String(shifted.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function localHour(ms: number, tzOffsetMin: number): number {
  return new Date(ms - tzOffsetMin * 60_000).getUTCHours();
}

function formatModel(
  providerRaw: string,
  modelRaw: string,
  connNameRaw: string,
  conn?: ConnectionInfo,
): string | null {
  const provider = providerRaw || String(conn?.provider || '').trim();
  const model = modelRaw || String(conn?.model || '').trim();
  const name = connNameRaw || String(conn?.name || '').trim();
  if (provider && model) {
    const prefix = new RegExp(`^${provider.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*/\\s*`, 'i');
    return `${provider} / ${model.replace(prefix, '')}`;
  }
  return name || model || null;
}

function extractModelFast(msg: any, connMap: Map<string, ConnectionInfo>): string | null {
  const extra = msg?.extra && typeof msg.extra === 'object' ? msg.extra : {};
  const meta = msg?.metadata && typeof msg.metadata === 'object' ? msg.metadata : {};
  const swipeId = typeof msg?.swipe_id === 'number' && msg.swipe_id >= 0 ? msg.swipe_id : 0;
  const swipeInfo = Array.isArray(extra.swipe_info) ? extra.swipe_info[swipeId] : null;
  const swipeExtra = swipeInfo?.extra && typeof swipeInfo.extra === 'object' ? swipeInfo.extra : swipeInfo || {};

  const provider = String(swipeExtra.provider ?? extra.provider ?? meta.provider ?? '').trim();
  const model = String(swipeExtra.model ?? extra.model ?? meta.model ?? '').trim();
  const connId = String(swipeExtra.connection_id ?? extra.connection_id ?? meta.connection_id ?? '').trim();
  const connName = String(swipeExtra.connection_name ?? extra.connection_name ?? '').trim();

  return formatModel(provider, model, connName, connId ? connMap.get(connId) : undefined);
}

interface BreakdownInfo {
  model: string | null;
  tokensIn: number;
  tokensOut: number;
}

/**
 * Extract model label AND prompt/completion token counts from Lumiverse's Saved Prompt Breakdown.
 */
async function extractBreakdownInfo(
  messageId: string,
  connMap: Map<string, ConnectionInfo>,
  userId?: string,
): Promise<BreakdownInfo> {
  if (!messageId || typeof spindle.generate?.getBreakdown !== 'function') {
    return { model: null, tokensIn: 0, tokensOut: 0 };
  }
  try {
    const bd = await spindle.generate.getBreakdown(messageId, userId);
    if (!bd || typeof bd !== 'object') return { model: null, tokensIn: 0, tokensOut: 0 };

    const provider = String(bd.provider ?? bd.meta?.provider ?? bd.generation?.provider ?? '').trim();
    const model = String(bd.model ?? bd.meta?.model ?? bd.generation?.model ?? '').trim();
    const connId = String(bd.connection_id ?? bd.connectionId ?? bd.meta?.connection_id ?? '').trim();
    const connName = String(bd.connection_name ?? bd.connectionName ?? bd.profile_name ?? '').trim();

    const usage = bd.usage ?? bd.meta?.usage ?? bd.generation?.usage ?? {};
    const tokensIn = Number(
      usage.prompt_tokens ??
      usage.input_tokens ??
      bd.prompt_tokens ??
      bd.input_tokens ??
      bd.total_tokens ??
      bd.totalTokens ??
      0,
    ) || 0;
    const tokensOut = Number(
      usage.completion_tokens ??
      usage.output_tokens ??
      bd.completion_tokens ??
      bd.output_tokens ??
      0,
    ) || 0;

    return {
      model: formatModel(provider, model, connName, connId ? connMap.get(connId) : undefined),
      tokensIn,
      tokensOut,
    };
  } catch {
    return { model: null, tokensIn: 0, tokensOut: 0 };
  }
}

async function loadConnections(userId?: string): Promise<Map<string, ConnectionInfo>> {
  const map = new Map<string, ConnectionInfo>();
  try {
    const list = await spindle.connections.list(userId);
    if (Array.isArray(list)) {
      for (const c of list) if (c?.id) map.set(String(c.id), c);
    }
  } catch {
    // Connections API optional
  }
  return map;
}

/**
 * Compute live analytics for the requested window (7 or 30 days) plus active streak.
 */
async function computePulse(daysWindow: number, tzOffsetMin: number, userId?: string) {
  const uOpt = userId ? { userId } : {};
  const now = Date.now();
  const windowDays = daysWindow === 30 ? 30 : 7;
  // Look back up to 60 days for streak calculation even when viewing 7D
  const streakLookbackMs = now - 60 * 86_400_000;
  const windowStartMs = now - (windowDays - 1) * 86_400_000;

  const todayKey = localDayKey(now, tzOffsetMin);
  const yesterdayKey = localDayKey(now - 86_400_000, tzOffsetMin);

  const [chars, personas, chats, connMap] = await Promise.all([
    listAll<CharacterInfo>((o) => spindle.characters.list(o), uOpt),
    listAll<PersonaInfo>((o) => spindle.personas.list(o), uOpt).catch(() => []),
    listAll<any>((o) => spindle.chats.list(o), uOpt),
    loadConnections(userId),
  ]);

  const charMap = new Map<string, CharacterInfo>();
  for (const c of chars) charMap.set(String(c.id), c);

  const personaById = new Map<string, PersonaInfo>();
  const personaByName = new Map<string, PersonaInfo>();
  for (const p of personas) {
    personaById.set(String(p.id), p);
    if (p.name) personaByName.set(p.name.trim().toLowerCase(), p);
  }

  // Only inspect chats updated within the streak lookback window
  const recentChats = chats.filter((c) => {
    const updated = toMs(c.updated_at) ?? toMs(c.created_at);
    return updated === null || updated >= streakLookbackMs;
  });

  const activeDaySet = new Set<string>();
  const charTotals = new Map<string, { id: string; name: string; imageId: string | null; msgs: number; words: number }>();
  const personaTotals = new Map<string, { id: string; name: string; imageId: string | null; msgs: number }>();
  const modelTotals = new Map<string, number>();
  const pendingBreakdowns: Array<{ id: string; ms: number; isToday: boolean; charLen: number; hasModel: boolean }> = [];

  let todayMsgs = 0;
  let windowMsgs = 0;
  let userWords = 0;
  let botWords = 0;
  let nightMsgs = 0;
  let tokensInToday = 0;
  let tokensOutToday = 0;
  let tokensEstimated = false;
  let peakHourBuckets = Array(24).fill(0);

  await pool(recentChats, 5, async (chat) => {
    let msgs: any[] = [];
    try {
      msgs = await spindle.chat.getMessages(String(chat.id), {
        tail: windowDays === 30 ? 250 : 120,
        light: true,
        includeExtra: true,
      });
    } catch {
      try {
        msgs = await spindle.chat.getMessages(String(chat.id), { tail: 120 });
      } catch {
        return;
      }
    }

    const charId = String(chat.character_id || `chat:${chat.id}`);
    const ch = charMap.get(charId);
    const charName = ch?.name || chat.name || 'Character';
    const imageId = ch?.image_id || null;

    let seenUser = false;
    for (const m of Array.isArray(msgs) ? msgs : []) {
      const role = String(m?.role || '').toLowerCase();
      if (role === 'system') continue;
      const isUser = role === 'user';
      if (isUser) seenUser = true;
      // Skip card greeting before first user message
      if (!isUser && !seenUser) continue;

      const content = typeof m?.content === 'string' ? m.content : '';
      if (!content.trim()) continue;

      const swipeId = typeof m?.swipe_id === 'number' && m.swipe_id >= 0 ? m.swipe_id : 0;
      const ms =
        toMs(Array.isArray(m.swipe_dates) ? m.swipe_dates[swipeId] : null) ??
        toMs(m.created_at) ??
        toMs(m.timestamp) ??
        toMs(m.extra?.send_date);
      if (!ms || ms < streakLookbackMs) continue;

      const day = localDayKey(ms, tzOffsetMin);
      activeDaySet.add(day);

      if (!chartKeySet.has(day)) continue;

      // Inside selected window (7D or 30D)
      windowMsgs++;
      dailyCounts[day] = (dailyCounts[day] || 0) + 1;
      if (day === todayKey) todayMsgs++;

      const hr = localHour(ms, tzOffsetMin);
      peakHourBuckets[hr]++;
      if (hr < 6) nightMsgs++;

      const words = countProseWords(content);
      if (isUser) {
        userWords += words;
        // Track Persona (Sona) usage
        const extra = m?.extra && typeof m.extra === 'object' ? m.extra : {};
        const pId = extra.persona_id ?? extra.personaId ?? m.persona_id;
        const rawName = typeof m.name === 'string' ? m.name.trim() : '';
        const matched =
          (pId && personaById.get(String(pId))) ||
          (rawName && personaByName.get(rawName.toLowerCase())) ||
          null;
        const sonaName = matched?.name || rawName;
        if (sonaName) {
          const sonaKey = matched ? `id:${matched.id}` : `name:${sonaName.toLowerCase()}`;
          const prev = personaTotals.get(sonaKey) || {
            id: sonaKey,
            name: sonaName,
            imageId: matched?.image_id || null,
            msgs: 0,
          };
          prev.msgs++;
          personaTotals.set(sonaKey, prev);
        }
      } else {
        botWords += words;
      }

      const entry = charTotals.get(charId) || { id: charId, name: charName, imageId, msgs: 0, words: 0 };
      entry.msgs++;
      entry.words += words;
      charTotals.set(charId, entry);

      if (!isUser) {
        const isToday = day === todayKey;
        const fastModel = extractModelFast(m, connMap);
        if (fastModel) {
          modelTotals.set(fastModel, (modelTotals.get(fastModel) || 0) + 1);
        }

        // Check if message extra already has usage tokens for today
        const extraUsage = m?.extra?.usage && typeof m.extra.usage === 'object' ? m.extra.usage : {};
        const extraIn = Number(extraUsage.prompt_tokens ?? extraUsage.input_tokens ?? m?.extra?.prompt_tokens ?? 0) || 0;
        const extraOut = Number(extraUsage.completion_tokens ?? extraUsage.output_tokens ?? m?.extra?.completion_tokens ?? 0) || 0;

        if (isToday && (extraIn > 0 || extraOut > 0)) {
          tokensInToday += extraIn;
          tokensOutToday += extraOut || Math.round(content.length / 3.8);
        } else if (m.id && (isToday || !fastModel)) {
          pendingBreakdowns.push({
            id: String(m.id),
            ms,
            isToday,
            charLen: content.length,
            hasModel: Boolean(fastModel),
          });
        } else if (isToday) {
          tokensOutToday += Math.round(content.length / 3.8);
          tokensEstimated = true;
        }
      }
    }
  });

  // Always resolve ALL of today's assistant breakdowns first (for accurate Tokens In/Out Today),
  // then up to 80 recent replies in the window for accurate model stats.
  const todayItems = pendingBreakdowns.filter((x) => x.isToday);
  const olderItems = pendingBreakdowns
    .filter((x) => !x.isToday && !x.hasModel)
    .sort((a, b) => b.ms - a.ms)
    .slice(0, 80);

  await pool([...todayItems, ...olderItems], 10, async (item) => {
    const info = await extractBreakdownInfo(item.id, connMap, userId);
    if (!item.hasModel && info.model) {
      modelTotals.set(info.model, (modelTotals.get(info.model) || 0) + 1);
    }
    if (item.isToday) {
      if (info.tokensIn > 0) tokensInToday += info.tokensIn;
      if (info.tokensOut > 0) {
        tokensOutToday += info.tokensOut;
      } else {
        tokensOutToday += Math.round(item.charLen / 3.8);
        tokensEstimated = true;
      }
    }
  });

  // Calculate current active streak (counting back from today, or yesterday if none yet today)
  let streak = 0;
  let cursorMs = activeDaySet.has(todayKey)
    ? now
    : activeDaySet.has(yesterdayKey)
      ? now - 86_400_000
      : 0;

  if (cursorMs > 0) {
    while (streak < 60) {
      const k = localDayKey(cursorMs, tzOffsetMin);
      if (!activeDaySet.has(k)) break;
      streak++;
      cursorMs -= 86_400_000;
    }
  }

  // Peak hour label
  let peakHour = 0;
  for (let h = 1; h < 24; h++) {
    if (peakHourBuckets[h] > peakHourBuckets[peakHour]) peakHour = h;
  }

  const topCharacters = [...charTotals.values()]
    .sort((a, b) => b.msgs - a.msgs)
    .slice(0, 5);

  const topPersonas = [...personaTotals.values()]
    .sort((a, b) => b.msgs - a.msgs)
    .slice(0, 5);

  const topModels = [...modelTotals.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, replies]) => ({ name, replies }));

  const daily = chartKeys.map((date) => ({
    date,
    count: dailyCounts[date] || 0,
    isToday: date === todayKey,
  }));

  const payload = {
    windowDays,
    updatedAt: now,
    todayMsgs,
    windowMsgs,
    streak,
    activeToday: activeDaySet.has(todayKey),
    userWords,
    botWords,
    totalWords: userWords + botWords,
    tokensToday: {
      in: tokensInToday,
      out: tokensOutToday,
      total: tokensInToday + tokensOutToday,
      estimated: tokensEstimated,
    },
    nightPct: windowMsgs > 0 ? Math.round((nightMsgs / windowMsgs) * 100) : 0,
    peakHour: windowMsgs > 0 ? peakHour : null,
    daily,
    topCharacters,
    topPersonas,
    topModels,
    chatsScanned: recentChats.length,
  };

  // Persist snapshot for instant loads next time
  await spindle.userStorage
    .setJson(`pulse_${windowDays}.json`, payload, { ...uOpt })
    .catch(() => {});

  return payload;
}

function replyTo(payload: Record<string, unknown>, userId?: string, frontendSessionId?: string) {
  const opts = frontendSessionId ? { frontendSessionId } : undefined;
  spindle.sendToFrontend(payload, userId, opts);
}

spindle.onFrontendMessage(async (payload: any, userId?: string, frontendSessionId?: string) => {
  if (!payload || typeof payload !== 'object' || !payload.type) return;
  const reqId = payload.reqId;
  const uOpt = userId ? { userId } : {};

  const ok = (data: unknown) => replyTo({ type: 'pulse_res', reqId, ok: true, data }, userId, frontendSessionId);
  const fail = (err: unknown) => {
    const message = err instanceof Error ? err.message : String(err);
    spindle.log?.error?.(`[Roleplay Pulse] ${payload.type} failed:`, err);
    replyTo({ type: 'pulse_res', reqId, ok: false, error: message }, userId, frontendSessionId);
  };

  try {
    switch (payload.type) {
      case 'pulse_cached': {
        const days = Number(payload.days) === 30 ? 30 : 7;
        const cached = await spindle.userStorage
          .getJson(`pulse_${days}.json`, { fallback: null, ...uOpt })
          .catch(() => null);
        ok(cached);
        break;
      }

      case 'pulse_refresh': {
        const days = Number(payload.days) === 30 ? 30 : 7;
        const tzOffset = Number.isFinite(Number(payload.tzOffset)) ? Number(payload.tzOffset) : 0;
        const data = await computePulse(days, tzOffset, userId);
        ok(data);
        break;
      }

      default:
        break;
    }
  } catch (err) {
    fail(err);
  }
});

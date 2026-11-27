/**
 * 全能猫 AI · DeepSeek Harness 插件（Host 半边）
 *
 * 只做三件事：
 *  1. 把站点会话 Cookie 保存在本机凭证库（不落浏览器 localStorage）；
 *  2. 代浏览器访问全能猫 AI 的公开接口与用户接口，避免跨域；
 *  3. 提供 /api/wanfa/* 本地路由给 Client 半边调用。
 *
 * 不保存邮箱密码，不转发上游密钥，不绕过站点计费。
 */
const DEFAULT_BASE_URL = 'https://wanfagame.com';
const SESSION_REF = 'wanfa.session';
const MAX_BODY = 64 * 1024;
const LOOPBACK = new Set(['127.0.0.1', 'localhost', '::1', '[::1]']);

export const inject = ['webServer', 'credentials'];

class ApiError extends Error {
  constructor(status, message, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function json(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(JSON.stringify(payload));
}

function fail(res, status, message, code) {
  json(res, status, { ok: false, error: { message, code: code || undefined } });
}

function hostOf(value) {
  const text = String(value || '').trim().toLowerCase();
  if (text.startsWith('[')) return text.slice(0, text.indexOf(']') + 1);
  return text.replace(/:\d+$/, '');
}

function isTrusted(req) {
  const host = hostOf(req.headers.host);
  const local = String(req.socket?.localAddress || '').toLowerCase();
  if (!host) return true;
  return LOOPBACK.has(host) || host === local;
}

function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    const url = new URL(origin);
    return LOOPBACK.has(hostOf(url.host));
  } catch {
    return false;
  }
}

function normalizeBaseUrl(raw) {
  if (typeof raw !== 'string' || raw.trim() === '') {
    throw new ApiError(400, '站点地址不能为空', 'bad_base_url');
  }
  let url;
  try {
    url = new URL(raw.trim());
  } catch {
    throw new ApiError(400, '站点地址格式不正确', 'bad_base_url');
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new ApiError(400, '站点地址只支持 http/https', 'bad_base_url');
  }
  if (url.username || url.password) {
    throw new ApiError(400, '站点地址不能包含账号密码', 'bad_base_url');
  }
  if (url.search || url.hash || (url.pathname !== '/' && url.pathname !== '')) {
    throw new ApiError(400, '站点地址只填写域名，不要带路径或参数', 'bad_base_url');
  }
  const host = url.hostname.toLowerCase();
  if (['0.0.0.0', '169.254.169.254', 'metadata.google.internal', '::'].includes(host)) {
    throw new ApiError(400, '不允许访问该地址', 'bad_base_url');
  }
  if (url.protocol === 'http:' && !LOOPBACK.has(host) && host !== 'localhost') {
    throw new ApiError(400, '远程站点必须使用 HTTPS', 'bad_base_url');
  }
  return `${url.protocol}//${url.host}`;
}

async function readJson(req) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY) throw new ApiError(413, '请求体过大', 'payload_too_large');
    chunks.push(chunk);
  }
  if (size === 0) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new ApiError(400, '请求体不是合法 JSON', 'bad_json');
  }
}

async function siteJson(base, path, options = {}) {
  const headers = { Accept: 'application/json', ...(options.headers || {}) };
  if (options.cookie) headers.Cookie = options.cookie;
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  let response;
  try {
    response = await fetch(`${base}${path}`, {
      method: options.method || 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      redirect: 'manual',
      signal: AbortSignal.timeout(options.timeoutMs || 20_000),
    });
  } catch (err) {
    const message =
      err && err.name === 'TimeoutError'
        ? '连接站点超时，请检查网络或站点状态。'
        : '无法连接站点，请检查站点地址与网络。';
    throw new ApiError(502, message, 'network_error');
  }
  const text = await response.text();
  let payload = null;
  try {
    payload = text ? JSON.parse(text) : null;
  } catch {
    payload = null;
  }
  if (!response.ok) {
    const message =
      payload && payload.error && typeof payload.error.message === 'string'
        ? payload.error.message
        : `站点返回 HTTP ${response.status}`;
    const code = payload && payload.error && payload.error.code;
    throw new ApiError(response.status, message, code);
  }
  if (response.status === 204 || !payload) return { data: null, response };
  if (payload.data !== undefined) return { data: payload.data, response };
  return { data: payload, response };
}

function cookieFrom(response) {
  let list = [];
  if (typeof response.headers.getSetCookie === 'function') list = response.headers.getSetCookie();
  else {
    const single = response.headers.get('set-cookie');
    if (single) list = [single];
  }
  for (const raw of list) {
    const pair = String(raw).split(';')[0].trim();
    if (pair.startsWith('wf_session=')) return pair;
  }
  return null;
}

async function storedSession(ctx) {
  try {
    const resolved = await ctx.credentials.resolve(SESSION_REF);
    return resolved && resolved.value ? resolved.value : null;
  } catch {
    return null;
  }
}

async function requireSession(ctx) {
  const cookie = await storedSession(ctx);
  if (!cookie) throw new ApiError(401, '请先登录全能猫 AI 账号', 'not_logged_in');
  return cookie;
}

function baseFrom(req, body) {
  const url = new URL(req.url || '/', 'http://127.0.0.1');
  return normalizeBaseUrl(body?.baseUrl || url.searchParams.get('baseUrl') || DEFAULT_BASE_URL);
}

function register(ctx, path, handler) {
  return ctx.webServer.register({
    kind: 'exact',
    path,
    handler: async (req, res) => {
      if (!isTrusted(req) || !sameOrigin(req)) {
        fail(res, 403, '只允许从本机 DSH 页面调用。', 'forbidden');
        return;
      }
      try {
        await handler(req, res);
      } catch (err) {
        if (err instanceof ApiError) {
          fail(res, err.status, err.message, err.code);
          return;
        }
        ctx.logger?.warn?.(err, 'wanfagame plugin request failed');
        fail(res, 500, '插件内部错误，请查看 DSH 日志。', 'internal_error');
      }
    },
  });
}

export function apply(ctx) {
  ctx.effect(() => {
    const disposers = [];
    const add = (path, handler) => disposers.push(register(ctx, path, handler));

    add('/api/wanfa/session', async (req, res) => {
      const base = baseFrom(req);
      const cookie = await storedSession(ctx);
      if (!cookie) {
        json(res, 200, { ok: true, data: { configured: false, baseUrl: base } });
        return;
      }
      try {
        const me = await siteJson(base, '/api/me', { cookie });
        json(res, 200, { ok: true, data: { configured: true, baseUrl: base, me: me.data } });
      } catch (err) {
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          await ctx.credentials.unset(SESSION_REF).catch(() => {});
          json(res, 200, { ok: true, data: { configured: false, baseUrl: base } });
          return;
        }
        throw err;
      }
    });

    add('/api/wanfa/login', async (req, res) => {
      if (req.method !== 'POST') return fail(res, 405, '只支持 POST。', 'method_not_allowed');
      const body = await readJson(req);
      const base = baseFrom(req, body);
      if (typeof body.email !== 'string' || typeof body.password !== 'string') {
        return fail(res, 400, '请输入邮箱和密码。', 'bad_credentials');
      }
      let result;
      try {
        result = await siteJson(base, '/api/auth/login', {
          method: 'POST',
          body: { email: body.email.trim(), password: body.password },
        });
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          return fail(res, 401, '邮箱或密码不正确。', 'invalid_credentials');
        }
        throw err;
      }
      const cookie = cookieFrom(result.response);
      if (!cookie) return fail(res, 502, '站点未返回登录会话，请确认版本。', 'no_session');
      await ctx.credentials.set(SESSION_REF, cookie);
      const me = await siteJson(base, '/api/me', { cookie });
      json(res, 200, { ok: true, data: { configured: true, baseUrl: base, me: me.data } });
    });

    add('/api/wanfa/logout', async (req, res) => {
      if (req.method !== 'POST') return fail(res, 405, '只支持 POST。', 'method_not_allowed');
      await ctx.credentials.unset(SESSION_REF).catch(() => {});
      json(res, 200, { ok: true, data: { configured: false } });
    });

    add('/api/wanfa/overview', async (req, res) => {
      const base = baseFrom(req);
      const cookie = await requireSession(ctx);
      const [me, dashboard, models, site] = await Promise.all([
        siteJson(base, '/api/me', { cookie }),
        siteJson(base, '/api/dashboard', { cookie }),
        siteJson(base, '/api/public/models'),
        siteJson(base, '/api/public/site'),
      ]);
      json(res, 200, {
        ok: true,
        data: { me: me.data, dashboard: dashboard.data, models: models.data, site: site.data },
      });
    });

    add('/api/wanfa/public', async (req, res) => {
      const base = baseFrom(req);
      const [site, models, status] = await Promise.all([
        siteJson(base, '/api/public/site'),
        siteJson(base, '/api/public/models'),
        siteJson(base, '/api/public/status').catch(() => ({ data: null })),
      ]);
      json(res, 200, { ok: true, data: { site: site.data, models: models.data, status: status.data } });
    });

    add('/api/wanfa/keys', async (req, res) => {
      const base = baseFrom(req);
      const cookie = await requireSession(ctx);
      if (req.method === 'GET') {
        const keys = await siteJson(base, '/api/keys', { cookie });
        json(res, 200, { ok: true, data: { keys: keys.data } });
        return;
      }
      if (req.method === 'POST') {
        const body = await readJson(req);
        const name = typeof body.name === 'string' && body.name.trim() ? body.name.trim().slice(0, 50) : 'DSH 插件 Key';
        const created = await siteJson(base, '/api/keys', {
          method: 'POST',
          cookie,
          body: { name },
        });
        json(res, 200, { ok: true, data: created.data });
        return;
      }
      fail(res, 405, '只支持 GET/POST。', 'method_not_allowed');
    });

    add('/api/wanfa/keys/delete', async (req, res) => {
      if (req.method !== 'POST') return fail(res, 405, '只支持 POST。', 'method_not_allowed');
      const body = await readJson(req);
      const base = baseFrom(req, body);
      const cookie = await requireSession(ctx);
      if (typeof body.id !== 'string' || body.id.length < 10) {
        return fail(res, 400, 'Key 标识不正确。', 'bad_key_id');
      }
      await siteJson(base, `/api/keys/${encodeURIComponent(body.id)}`, { method: 'DELETE', cookie });
      json(res, 200, { ok: true, data: { deleted: true } });
    });

    add('/api/wanfa/quick-test', async (req, res) => {
      if (req.method !== 'POST') return fail(res, 405, '只支持 POST。', 'method_not_allowed');
      const body = await readJson(req);
      const base = baseFrom(req, body);
      const cookie = await requireSession(ctx);
      const result = await siteJson(base, '/api/me/quick-test', {
        method: 'POST',
        cookie,
        body: {},
        timeoutMs: 75_000,
      });
      json(res, 200, { ok: true, data: result.data });
    });

    return () => disposers.forEach((dispose) => dispose());
  });
}

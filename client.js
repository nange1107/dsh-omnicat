/**
 * 全能猫 AI · DeepSeek Harness 插件（Client 半边）
 *
 * 侧边栏底部一个入口，点开为浮层面板：登录、余额、今日用量、模型分时价、
 * API Key、一键连通性测试。所有网络请求都走 Host 的 /api/wanfa/*，
 * 浏览器不直接接触站点 Cookie。
 */
window.__ModuleLoader__.load({
  id: 'dsh-omnicat',
  factory(require) {
    const React = require('react');
    const { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } = React;
    const h = React.createElement;

    const NS = 'dsh-omnicat';
    const DEFAULT_BASE = 'https://omnicat.cn';
    const BASE_KEY = 'omnicat.dsh.baseUrl';
    const LEGACY_BASE_KEY = 'wanfagame.dsh.baseUrl';

    function loadStoredBase() {
      try {
        const saved = localStorage.getItem(BASE_KEY) || localStorage.getItem(LEGACY_BASE_KEY);
        if (!saved) return DEFAULT_BASE;
        const url = new URL(saved);
        if (url.hostname === 'wanfagame.com' || url.hostname.endsWith('.wanfagame.com')) {
          url.hostname = 'omnicat.cn';
          const next = url.toString().replace(/\/$/, '');
          localStorage.setItem(BASE_KEY, next);
          localStorage.removeItem(LEGACY_BASE_KEY);
          return next;
        }
        localStorage.setItem(BASE_KEY, saved.replace(/\/$/, ''));
        localStorage.removeItem(LEGACY_BASE_KEY);
        return saved.replace(/\/$/, '');
      } catch {
        return DEFAULT_BASE;
      }
    }

    const ZH = {
      'action.title': '全能猫 AI',
      'panel.title': '全能猫 AI',
      'panel.subtitle': '一个 Key，接入前沿大模型',
      'panel.loginTitle': '连接你的全能猫 AI 账号',
      'panel.loginDesc': '登录后在这里查看余额、用量与 Key；密码只用于本次登录，不会写入磁盘。',
      'field.baseUrl': '站点地址',
      'field.email': '邮箱',
      'field.password': '密码',
      'btn.login': '登录',
      'btn.loggingIn': '登录中…',
      'btn.logout': '退出',
      'btn.refresh': '刷新',
      'btn.test': '一键测试',
      'btn.testing': '测试中…',
      'btn.create': '创建 Key',
      'btn.creating': '创建中…',
      'btn.copy': '复制',
      'btn.copied': '已复制',
      'btn.close': '关闭',
      'btn.delete': '删除',
      'tab.overview': '总览',
      'tab.models': '模型价格',
      'tab.keys': 'API Key',
      'wallet.total': '可用余额',
      'wallet.gift': '赠送金',
      'wallet.principal': '本金',
      'today.requests': '今日请求',
      'today.cost': '今日消费',
      'period.peak': '高峰',
      'period.offpeak': '空闲',
      'period.current': '当前',
      'trial.badge': '试用额度',
      'trial.hint': '新用户注册即送试用金，可直接测试模型。',
      'quick.title': '连通性测试',
      'quick.hint': '用一条极短请求验证 Key、上游与计费链路，费用从余额扣除。',
      'quick.running': '正在请求模型…',
      'quick.reply': '模型回复',
      'quick.cost': '本次费用',
      'quick.tokens': 'Token',
      'quick.latency': '耗时',
      'keys.title': '我的 API Key',
      'keys.empty': '还没有 Key，创建一个即可接入。',
      'keys.once': '新 Key 只显示这一次，请立即复制保存。',
      'keys.createPlaceholder': 'Key 名称，例如：我的应用',
      'keys.created': '已创建',
      'keys.status.active': '启用',
      'keys.status.disabled': '停用',
      'models.title': '模型与分时价格',
      'models.input': '输入',
      'models.output': '输出',
      'models.cache': '缓存命中',
      'models.peak': '高峰',
      'models.offpeak': '空闲',
      'models.official': '官方价',
      'models.perM': '元 / 百万 tokens',
      'links.topup': '充值',
      'links.docs': '接入文档',
      'links.status': '服务状态',
      'links.site': '打开官网',
      'status.connected': '已连接',
      'login.needAccount': '还没有账号？',
      'login.register': '免费注册',
      'error.title': '出了点问题',
      'footer.secure': '会话仅保存在本机 DSH 凭证库',
      'sla': '人工到账承诺',
      'loading': '加载中…',
      'empty': '暂无数据',
      'today': '今日',
      'month': '本月',
    };

    const EN = {
      'action.title': 'OmniCat AI',
      'panel.title': 'OmniCat AI',
      'panel.subtitle': 'One key for frontier models',
      'panel.loginTitle': 'Connect your OmniCat AI account',
      'panel.loginDesc': 'Sign in to see balance, usage and keys. Your password is used once and never written to disk.',
      'field.baseUrl': 'Site URL',
      'field.email': 'Email',
      'field.password': 'Password',
      'btn.login': 'Sign in',
      'btn.loggingIn': 'Signing in…',
      'btn.logout': 'Sign out',
      'btn.refresh': 'Refresh',
      'btn.test': 'Run test',
      'btn.testing': 'Testing…',
      'btn.create': 'Create key',
      'btn.creating': 'Creating…',
      'btn.copy': 'Copy',
      'btn.copied': 'Copied',
      'btn.close': 'Close',
      'btn.delete': 'Delete',
      'tab.overview': 'Overview',
      'tab.models': 'Models',
      'tab.keys': 'API keys',
      'wallet.total': 'Available balance',
      'wallet.gift': 'Gift credit',
      'wallet.principal': 'Principal',
      'today.requests': 'Requests today',
      'today.cost': 'Cost today',
      'period.peak': 'Peak',
      'period.offpeak': 'Off-peak',
      'period.current': 'now',
      'trial.badge': 'Trial credit',
      'trial.hint': 'New accounts get trial credit for a first test call.',
      'quick.title': 'Connectivity test',
      'quick.hint': 'Sends one tiny request through the gateway and billing path. Normal usage charges apply.',
      'quick.running': 'Calling the model…',
      'quick.reply': 'Reply',
      'quick.cost': 'Cost',
      'quick.tokens': 'Tokens',
      'quick.latency': 'Latency',
      'keys.title': 'My API keys',
      'keys.empty': 'No keys yet. Create one to get started.',
      'keys.once': 'The new key is shown once. Copy it now.',
      'keys.createPlaceholder': 'Key name, e.g. my app',
      'keys.created': 'Created',
      'keys.status.active': 'Active',
      'keys.status.disabled': 'Disabled',
      'models.title': 'Models & time-of-day prices',
      'models.input': 'Input',
      'models.output': 'Output',
      'models.cache': 'Cache hit',
      'models.peak': 'Peak',
      'models.offpeak': 'Off-peak',
      'models.official': 'Official',
      'models.perM': 'CNY / 1M tokens',
      'links.topup': 'Top up',
      'links.docs': 'API docs',
      'links.status': 'Status',
      'links.site': 'Open site',
      'status.connected': 'Connected',
      'login.needAccount': 'No account?',
      'login.register': 'Sign up free',
      'error.title': 'Something went wrong',
      'footer.secure': 'Session stays in the local DSH credential store',
      'sla': 'Manual top-up promise',
      'loading': 'Loading…',
      'empty': 'No data',
      'today': 'Today',
      'month': 'This month',
    };

    // ---- 全局开合状态：侧边栏入口与浮层面板共享 ----
    // 存在 window 上，避免 DSH 客户端热更新后旧/新模块各持一份状态。
    const OPEN_STORE_KEY = '__omnicatDshOpenStore';
    const openStore = (() => {
      const root = typeof window !== 'undefined' ? window : globalThis;
      if (!root[OPEN_STORE_KEY]) {
        root[OPEN_STORE_KEY] = { open: false, listeners: new Set() };
      }
      return root[OPEN_STORE_KEY];
    })();
    function setOpenState(next) {
      if (openStore.open === next) return;
      openStore.open = next;
      openStore.listeners.forEach((fn) => fn());
    }
    function useOpenState() {
      return useSyncExternalStore(
        (onChange) => {
          openStore.listeners.add(onChange);
          return () => openStore.listeners.delete(onChange);
        },
        () => openStore.open,
        () => false,
      );
    }

    function languageOf(ctx) {
      try {
        if (ctx.locale && typeof ctx.locale.getSnapshot === 'function') {
          const active = String(ctx.locale.getSnapshot().active || '');
          return active.toLowerCase().startsWith('zh') ? 'zh' : 'en';
        }
      } catch {
        // ignore
      }
      try {
        return String(navigator.language || '').toLowerCase().startsWith('zh') ? 'zh' : 'en';
      } catch {
        return 'en';
      }
    }

    function useT(ctx) {
      const revision = useSyncExternalStore(
        (onChange) => {
          try {
            return ctx.locale && typeof ctx.locale.subscribe === 'function' ? ctx.locale.subscribe(onChange) : () => {};
          } catch {
            return () => {};
          }
        },
        () => {
          try {
            return ctx.locale && typeof ctx.locale.getSnapshot === 'function' ? ctx.locale.getSnapshot().revision : 0;
          } catch {
            return 0;
          }
        },
        () => 0,
      );
      const lang = languageOf(ctx);
      return useCallback(
        (key) => {
          const dict = lang === 'zh' ? ZH : EN;
          return dict[key] || ZH[key] || key;
        },
        [lang, revision],
      );
    }

    function money(value) {
      const n = Number(value || 0);
      if (!Number.isFinite(n)) return '¥0.00';
      const digits = n === 0 ? 2 : n < 0.001 ? 6 : n < 0.01 ? 4 : 2;
      return `¥${n.toFixed(digits)}`;
    }

    function price(value) {
      const n = Number(value || 0);
      if (!Number.isFinite(n)) return '¥0.000';
      const text = n.toFixed(4).replace(/0+$/, '').replace(/\.$/, '');
      return `¥${text}`;
    }

    function shortNumber(value) {
      const n = Number(value || 0);
      if (!Number.isFinite(n)) return '0';
      if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
      if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
      return String(Math.round(n));
    }

    function periodLabel(t, period) {
      return period === 'offpeak' ? t('period.offpeak') : t('period.peak');
    }

    const OMNICAT_MARK = 'data:image/png;base64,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';

    function Logo({ size = 34 }) {
      return h('img', {
        src: OMNICAT_MARK,
        width: size,
        height: size,
        alt: '',
        'aria-hidden': true,
        draggable: false,
        style: { display: 'block', flex: 'none', borderRadius: Math.round(size * 0.22) },
      });
    }

    function Spinner({ size = 14 }) {
      return h(
        'span',
        {
          'aria-hidden': true,
          style: {
            width: size,
            height: size,
            border: '2px solid currentColor',
            borderRightColor: 'transparent',
            borderRadius: '50%',
            display: 'inline-block',
            animation: 'wf-dsh-spin .8s linear infinite',
            verticalAlign: '-2px',
          },
        },
      );
    }

    function Dot({ tone = 'idle' }) {
      const color =
        tone === 'ok'
          ? 'var(--dsw-alias-state-success-primary)'
          : tone === 'warn'
            ? 'var(--dsw-alias-state-warn-primary)'
            : tone === 'error'
              ? 'var(--dsw-alias-state-error-primary)'
              : 'var(--dsw-alias-state-idle-primary)';
      return h('span', {
        'aria-hidden': true,
        style: { width: 7, height: 7, borderRadius: '50%', background: color, display: 'inline-block', flex: 'none' },
      });
    }

    function ErrorBox({ message }) {
      if (!message) return null;
      return h(
        'div',
        {
          role: 'alert',
          style: {
            margin: '10px 0',
            padding: '9px 11px',
            borderRadius: 9,
            border: '1px solid var(--dsw-alias-state-error-primary)',
            color: 'var(--dsw-alias-state-error-primary)',
            background: 'color-mix(in srgb, var(--dsw-alias-state-error-primary) 9%, transparent)',
            fontSize: 12,
            lineHeight: 1.55,
            wordBreak: 'break-word',
          },
        },
        message,
      );
    }

    function Field({ label, children }) {
      return h(
        'label',
        { style: { display: 'block', marginBottom: 11 } },
        h('span', { style: { display: 'block', fontSize: 11, color: 'var(--dsw-alias-label-secondary)', marginBottom: 5 } }, label),
        children,
      );
    }

    const inputStyle = {
      width: '100%',
      boxSizing: 'border-box',
      height: 34,
      padding: '0 10px',
      borderRadius: 8,
      border: '1px solid var(--dsw-alias-border-l1)',
      background: 'var(--dsw-alias-bg-base)',
      color: 'var(--dsw-alias-label-primary)',
      fontSize: 13,
      outline: 'none',
    };

    function Button({ children, onClick, disabled, kind = 'secondary', style, type = 'button' }) {
      const primary = kind === 'primary';
      return h(
        'button',
        {
          type,
          onClick,
          disabled,
          style: {
            height: 32,
            padding: '0 12px',
            borderRadius: 8,
            border: `1px solid ${primary ? 'transparent' : 'var(--dsw-alias-border-l1)'}`,
            background: primary ? 'var(--dsw-alias-brand-primary)' : 'var(--dsw-alias-bg-layer-2)',
            color: primary ? '#fff' : 'var(--dsw-alias-label-primary)',
            fontSize: 12,
            fontWeight: primary ? 600 : 500,
            cursor: disabled ? 'not-allowed' : 'pointer',
            opacity: disabled ? 0.55 : 1,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            whiteSpace: 'nowrap',
            ...style,
          },
        },
        children,
      );
    }

    const CSS = `
      @keyframes wf-dsh-spin { to { transform: rotate(360deg); } }
      .wf-dsh-action {
        display: flex; align-items: center; gap: 9px; width: 100%; height: 38px;
        padding: 0 9px; border-radius: 10px; cursor: pointer;
        border: 1px solid var(--dsw-alias-border-l1);
        background: var(--dsw-alias-bg-layer-1);
        color: var(--dsw-alias-label-primary);
        font: inherit; font-size: 12.5px; text-align: left;
        transition: background .15s ease, border-color .15s ease;
      }
      .wf-dsh-action:hover, .wf-dsh-action[data-open="true"] {
        background: var(--dsw-alias-bg-layer-2);
        border-color: var(--dsw-alias-border-l2);
      }
      .wf-dsh-action[data-rail="true"] { width: 40px; height: 40px; padding: 0; justify-content: center; }
      .wf-dsh-action .wf-dsh-action-text { flex: 1 1 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .wf-dsh-layer { position: fixed; inset: 0; z-index: 1000; pointer-events: none; }
      .wf-dsh-panel {
        position: absolute; right: 18px; bottom: 72px;
        width: 422px; max-width: calc(100vw - 32px);
        height: min(650px, calc(100vh - 96px));
        display: flex; flex-direction: column; overflow: hidden;
        pointer-events: auto !important; border-radius: 16px;
        border: 1px solid var(--dsw-alias-border-l2);
        background: var(--dsw-alias-bg-overlay);
        color: var(--dsw-alias-label-primary);
        box-shadow: 0 24px 70px rgba(0,0,0,.34), 0 2px 8px rgba(0,0,0,.18);
        animation: wf-dsh-in .16s ease-out;
      }
      @keyframes wf-dsh-in { from { opacity: 0; transform: translateY(6px) scale(.99); } to { opacity: 1; transform: none; } }
      @media (max-width: 640px) {
        .wf-dsh-panel { right: 8px; left: 8px; bottom: 8px; width: auto; height: min(82vh, 660px); }
      }
      .wf-dsh-head { display: flex; align-items: center; gap: 10px; padding: 14px 14px 12px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
      .wf-dsh-title { min-width: 0; flex: 1 1 auto; }
      .wf-dsh-title strong { display: block; font-size: 14px; line-height: 1.3; }
      .wf-dsh-title span { display: block; font-size: 10.5px; color: var(--dsw-alias-label-secondary); line-height: 1.4; margin-top: 2px; }
      .wf-dsh-tabs { display: flex; gap: 4px; padding: 8px 12px 0; border-bottom: 1px solid var(--dsw-alias-border-l1); }
      .wf-dsh-tab { height: 30px; padding: 0 11px; border: 0; border-bottom: 2px solid transparent; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 12px; cursor: pointer; }
      .wf-dsh-tab[data-active="true"] { color: var(--dsw-alias-brand-primary); border-bottom-color: var(--dsw-alias-brand-primary); }
      .wf-dsh-body { flex: 1 1 auto; overflow: auto; padding: 13px 14px 16px; }
      .wf-dsh-card { border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); border-radius: 12px; padding: 12px; margin-bottom: 10px; }
      .wf-dsh-label { font-size: 10.5px; color: var(--dsw-alias-label-secondary); letter-spacing: .02em; }
      .wf-dsh-big { font-size: 25px; font-weight: 650; letter-spacing: -.02em; line-height: 1.2; margin-top: 4px; }
      .wf-dsh-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
      .wf-dsh-kv { display: flex; justify-content: space-between; gap: 8px; font-size: 11.5px; padding: 3px 0; }
      .wf-dsh-kv span:first-child { color: var(--dsw-alias-label-secondary); }
      .wf-dsh-kv span:last-child { text-align: right; font-variant-numeric: tabular-nums; }
      .wf-dsh-row { display: flex; align-items: center; gap: 8px; }
      .wf-dsh-chip { display: inline-flex; align-items: center; gap: 4px; height: 20px; padding: 0 7px; border-radius: 999px; border: 1px solid var(--dsw-alias-border-l1); font-size: 10.5px; color: var(--dsw-alias-label-secondary); white-space: nowrap; }
      .wf-dsh-chip[data-tone="brand"] { color: var(--dsw-alias-brand-primary); border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 40%, transparent); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 8%, transparent); }
      .wf-dsh-model { border-bottom: 1px solid var(--dsw-alias-border-l1); padding: 11px 0; }
      .wf-dsh-model:last-child { border-bottom: 0; }
      .wf-dsh-model-title { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12.5px; font-weight: 600; }
      .wf-dsh-price { font-size: 11px; color: var(--dsw-alias-label-secondary); margin-top: 3px; }
      .wf-dsh-price b { color: var(--dsw-alias-label-primary); font-weight: 600; font-variant-numeric: tabular-nums; }
      .wf-dsh-key { border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; padding: 9px 10px; margin-bottom: 7px; }
      .wf-dsh-key-name { font-size: 12px; font-weight: 600; display: flex; justify-content: space-between; gap: 8px; }
      .wf-dsh-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 10.8px; word-break: break-all; }
      .wf-dsh-link { color: var(--dsw-alias-brand-primary); text-decoration: none; font-size: 11.5px; }
      .wf-dsh-link:hover { text-decoration: underline; }
      .wf-dsh-foot { display: flex; gap: 12px; flex-wrap: wrap; padding: 9px 14px 12px; border-top: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); }
      .wf-dsh-quickok { border: 1px solid color-mix(in srgb, var(--dsw-alias-state-success-primary) 38%, transparent); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 7%, transparent); border-radius: 10px; padding: 10px; margin-top: 9px; font-size: 11.5px; line-height: 1.6; }
      .wf-dsh-quickbad { border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 38%, transparent); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 7%, transparent); border-radius: 10px; padding: 10px; margin-top: 9px; font-size: 11.5px; line-height: 1.6; }
      .wf-dsh-sr { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }
    `;

    async function api(path, options = {}) {
      const headers = { Accept: 'application/json', ...(options.headers || {}) };
      if (options.body !== undefined) headers['Content-Type'] = 'application/json';
      const response = await fetch(path, {
        method: options.method || 'GET',
        headers,
        body: options.body === undefined ? undefined : JSON.stringify(options.body),
        credentials: 'same-origin',
        cache: 'no-store',
      });
      let payload = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }
      if (!response.ok || (payload && payload.ok === false)) {
        const message =
          payload && payload.error && payload.error.message
            ? payload.error.message
            : `请求失败（HTTP ${response.status}）`;
        const error = new Error(message);
        error.code = payload && payload.error ? payload.error.code : undefined;
        throw error;
      }
      return payload ? payload.data : null;
    }

    function LoginView({ ctx, t, initialBase, onLoggedIn }) {
      const [base, setBase] = useState(initialBase || DEFAULT_BASE);
      const [email, setEmail] = useState('');
      const [password, setPassword] = useState('');
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState('');
      const [site, setSite] = useState(null);

      useEffect(() => {
        let cancelled = false;
        api(`/api/wanfa/public?baseUrl=${encodeURIComponent(base)}`)
          .then((data) => {
            if (!cancelled) setSite(data);
          })
          .catch(() => {});
        return () => {
          cancelled = true;
        };
      }, [base]);

      async function submit(event) {
        event.preventDefault();
        if (busy) return;
        setBusy(true);
        setError('');
        try {
          const data = await api('/api/wanfa/login', {
            method: 'POST',
            body: { baseUrl: base.trim(), email: email.trim(), password },
          });
          try {
            localStorage.setItem(BASE_KEY, data.baseUrl);
          } catch {
            // ignore
          }
          onLoggedIn(data);
        } catch (err) {
          setError(err.message || '登录失败，请稍后再试。');
        } finally {
          setBusy(false);
        }
      }

      const trialText =
        site && site.site && site.site.trialEnabled
          ? `${t('trial.hint')}（${money(site.site.trialCredit)}）`
          : t('trial.hint');

      return h(
        'div',
        { style: { padding: '18px 16px 16px' } },
        h('h2', { style: { fontSize: 16, margin: '0 0 5px', lineHeight: 1.35 } }, t('panel.loginTitle')),
        h('p', { style: { fontSize: 11.5, color: 'var(--dsw-alias-label-secondary)', margin: '0 0 15px', lineHeight: 1.65 } }, t('panel.loginDesc')),
        h(ErrorBox, { message: error }),
        h(
          'form',
          { onSubmit: submit },
          h(Field, { label: t('field.baseUrl') }, h('input', {
            style: inputStyle,
            value: base,
            onChange: (e) => setBase(e.target.value),
            placeholder: DEFAULT_BASE,
            autoComplete: 'url',
          })),
          h(Field, { label: t('field.email') }, h('input', {
            style: inputStyle,
            value: email,
            onChange: (e) => setEmail(e.target.value),
            placeholder: 'you@example.com',
            autoComplete: 'username',
            inputMode: 'email',
          })),
          h(Field, { label: t('field.password') }, h('input', {
            style: inputStyle,
            type: 'password',
            value: password,
            onChange: (e) => setPassword(e.target.value),
            placeholder: '••••••••',
            autoComplete: 'current-password',
          })),
          h(
            Button,
            { kind: 'primary', type: 'submit', disabled: busy || !email.trim() || !password, style: { width: '100%', height: 36 } },
            busy ? h(Spinner) : null,
            busy ? t('btn.loggingIn') : t('btn.login'),
          ),
        ),
        h('div', { style: { fontSize: 10.5, color: 'var(--dsw-alias-label-secondary)', marginTop: 12, lineHeight: 1.6 } }, t('footer.secure')),
        h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 12, paddingTop: 11, borderTop: '1px solid var(--dsw-alias-border-l1)' } },
          h('span', { style: { fontSize: 11, color: 'var(--dsw-alias-label-secondary)' } }, trialText),
          h('a', { href: `${base.replace(/\/$/, '')}/register`, target: '_blank', rel: 'noreferrer', className: 'wf-dsh-link' }, `${t('login.needAccount')} ${t('login.register')}`),
        ),
      );
    }

    function OverviewTab({ ctx, t, data, onQuickTest, quick, quickBusy }) {
      const me = data.me || {};
      const wallet = me.wallet || {};
      const today = (data.dashboard && data.dashboard.today) || {};
      const site = data.site || {};
      const base = data.baseUrl || DEFAULT_BASE;
      const period = site.pricingPeriod === 'offpeak' ? 'offpeak' : 'peak';
      return h(
        'div',
        null,
        h(
          'div',
          { className: 'wf-dsh-card' },
          h('div', { className: 'wf-dsh-row', style: { justifyContent: 'space-between' } },
            h('span', { className: 'wf-dsh-label' }, t('wallet.total')),
            site.trialEnabled ? h('span', { className: 'wf-dsh-chip', 'data-tone': 'brand' }, t('trial.badge')) : null,
          ),
          h('div', { className: 'wf-dsh-big' }, money(wallet.total)),
          h('div', { className: 'wf-dsh-grid', style: { marginTop: 10 } },
            h('div', null,
              h('div', { className: 'wf-dsh-kv' }, h('span', null, t('wallet.principal')), h('span', null, money(wallet.principal))),
              h('div', { className: 'wf-dsh-kv' }, h('span', null, t('wallet.gift')), h('span', null, money(wallet.gift))),
            ),
            h('div', null,
              h('div', { className: 'wf-dsh-kv' }, h('span', null, t('today.requests')), h('span', null, shortNumber(today.requests))),
              h('div', { className: 'wf-dsh-kv' }, h('span', null, t('today.cost')), h('span', null, money(today.cost))),
            ),
          ),
          h('div', { className: 'wf-dsh-row', style: { gap: 6, marginTop: 8, flexWrap: 'wrap' } },
            h('span', { className: 'wf-dsh-chip' }, `${t('period.current')}：${periodLabel(t, period)}`),
            site.manualTopupSlaMinutes ? h('span', { className: 'wf-dsh-chip' }, `${t('sla')} ${site.manualTopupSlaMinutes} min`) : null,
            site.manualTopupServiceHours ? h('span', { className: 'wf-dsh-chip' }, site.manualTopupServiceHours) : null,
          ),
        ),
        h(
          'div',
          { className: 'wf-dsh-card' },
          h('div', { className: 'wf-dsh-row', style: { justifyContent: 'space-between' } },
            h('div', null,
              h('div', { style: { fontSize: 12.5, fontWeight: 600 } }, t('quick.title')),
              h('div', { className: 'wf-dsh-label', style: { marginTop: 2 } }, t('quick.hint')),
            ),
            h(Button, { kind: 'primary', onClick: onQuickTest, disabled: quickBusy }, quickBusy ? h(Spinner) : null, quickBusy ? t('btn.testing') : t('btn.test')),
          ),
          quick && !quickBusy
            ? h(
                'div',
                { className: quick.ok ? 'wf-dsh-quickok' : 'wf-dsh-quickbad' },
                quick.ok
                  ? h(
                      'div',
                      null,
                      h('div', null, h('b', null, t('quick.reply')), `：${quick.reply || '—'}`),
                      h('div', { style: { marginTop: 4 } },
                        `${t('quick.tokens')} ${quick.usage ? `${quick.usage.inputTokens} / ${quick.usage.outputTokens}` : '—'}`,
                        ` · ${t('quick.cost')} ${quick.cost ? money(quick.cost) : '—'}`,
                        quick.latencyMs ? ` · ${t('quick.latency')} ${quick.latencyMs}ms` : '',
                      ),
                    )
                  : h('div', null, quick.message || '测试未通过，请稍后重试。'),
              )
            : null,
        ),
        h(
          'div',
          { className: 'wf-dsh-card', style: { marginBottom: 0 } },
          h('div', { className: 'wf-dsh-row', style: { justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 } },
            h('a', { className: 'wf-dsh-link', href: `${base}/console/topup`, target: '_blank', rel: 'noreferrer' }, t('links.topup')),
            h('a', { className: 'wf-dsh-link', href: `${base}/console/docs`, target: '_blank', rel: 'noreferrer' }, t('links.docs')),
            h('a', { className: 'wf-dsh-link', href: `${base}/status`, target: '_blank', rel: 'noreferrer' }, t('links.status')),
            h('a', { className: 'wf-dsh-link', href: base, target: '_blank', rel: 'noreferrer' }, t('links.site')),
          ),
        ),
      );
    }

    function ModelsTab({ t, data }) {
      const models = (data.models || []).filter((m) => m.enabled !== false);
      const site = data.site || {};
      const current = site.pricingPeriod === 'offpeak' ? 'offpeak' : 'peak';
      if (!models.length) return h('div', { className: 'wf-dsh-label' }, t('empty'));
      return h(
        'div',
        null,
        h('div', { className: 'wf-dsh-label', style: { marginBottom: 3 } }, `${t('models.perM')} · ${t('period.current')}：${periodLabel(t, current)}`),
        models.map((model) => {
          const prices = model.prices || {};
          const off = prices.offpeak;
          const peakIn = prices.input;
          const peakOut = prices.output;
          const peakCache = prices.cache;
          const inPrice = current === 'offpeak' && off ? off.input : peakIn;
          const outPrice = current === 'offpeak' && off ? off.output : peakOut;
          const cachePrice = current === 'offpeak' && off ? off.cache : peakCache;
          return h(
            'div',
            { className: 'wf-dsh-model', key: model.id },
            h('div', { className: 'wf-dsh-model-title' },
              h('span', null, model.displayName || model.name),
              off ? h('span', { className: 'wf-dsh-chip', 'data-tone': 'brand' }, periodLabel(t, current)) : h('span', { className: 'wf-dsh-chip' }, t('models.peak')),
            ),
            off
              ? h('div', null,
                  h('div', { className: 'wf-dsh-price' },
                    h('span', { className: 'wf-dsh-chip' }, t('models.peak')),
                    ` ${t('models.input')} `, h('b', null, price(peakIn)),
                    ` · ${t('models.output')} `, h('b', null, price(peakOut)),
                    ` · ${t('models.cache')} `, h('b', null, price(peakCache)),
                  ),
                  h('div', { className: 'wf-dsh-price' },
                    h('span', { className: 'wf-dsh-chip', 'data-tone': 'brand' }, t('models.offpeak')),
                    ` ${t('models.input')} `, h('b', null, price(off.input)),
                    ` · ${t('models.output')} `, h('b', null, price(off.output)),
                    ` · ${t('models.cache')} `, h('b', null, price(off.cache)),
                  ),
                )
              : h('div', { className: 'wf-dsh-price' },
                  `${t('models.input')} `, h('b', null, price(inPrice)),
                  ` · ${t('models.output')} `, h('b', null, price(outPrice)),
                  ` · ${t('models.cache')} `, h('b', null, price(cachePrice)),
                ),
          );
        }),
      );
    }

    function KeysTab({ t, data, onRefresh, busy, setBusy, setError }) {
      const [list, setList] = useState([]);
      const [name, setName] = useState('');
      const [created, setCreated] = useState(null);
      const [loading, setLoading] = useState(true);
      const [copied, setCopied] = useState(false);
      const base = data.baseUrl || DEFAULT_BASE;

      const load = useCallback(async () => {
        setLoading(true);
        try {
          const result = await api(`/api/wanfa/keys?baseUrl=${encodeURIComponent(base)}`);
          setList(result.keys || []);
        } catch (err) {
          setError(err.message || '读取 Key 失败');
        } finally {
          setLoading(false);
        }
      }, [base, setError]);

      useEffect(() => {
        load();
      }, [load]);

      async function create() {
        if (busy) return;
        setBusy(true);
        setError('');
        try {
          const result = await api('/api/wanfa/keys', { method: 'POST', body: { baseUrl: base, name: name.trim() || 'DSH 插件 Key' } });
          setCreated(result.key || null);
          setName('');
          await load();
          if (onRefresh) onRefresh();
        } catch (err) {
          setError(err.message || '创建 Key 失败');
        } finally {
          setBusy(false);
        }
      }

      async function remove(key) {
        if (busy) return;
        if (!window.confirm(`确定删除 Key「${key.name}」？删除后使用它的应用会立即失效。`)) return;
        setBusy(true);
        setError('');
        try {
          await api('/api/wanfa/keys/delete', { method: 'POST', body: { baseUrl: base, id: key.id } });
          await load();
          if (onRefresh) onRefresh();
        } catch (err) {
          setError(err.message || '删除 Key 失败');
        } finally {
          setBusy(false);
        }
      }

      async function copy(text) {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        } catch {
          setError('复制失败，请手动选择文本。');
        }
      }

      return h(
        'div',
        null,
        h('div', { style: { fontSize: 12.5, fontWeight: 600, marginBottom: 8 } }, t('keys.title')),
        created
          ? h(
              'div',
              { className: 'wf-dsh-card', style: { borderColor: 'var(--dsw-alias-brand-primary)' } },
              h('div', { style: { fontSize: 12, fontWeight: 650, marginBottom: 4 } }, t('keys.created')),
              h('div', { className: 'wf-dsh-label', style: { marginBottom: 7, lineHeight: 1.5 } }, t('keys.once')),
              h('div', { className: 'wf-dsh-mono', style: { background: 'var(--dsw-alias-bg-base)', padding: 8, borderRadius: 7, border: '1px solid var(--dsw-alias-border-l1)' } }, created),
              h('div', { style: { display: 'flex', gap: 7, marginTop: 8 } },
                h(Button, { kind: 'primary', onClick: () => copy(created) }, copied ? t('btn.copied') : t('btn.copy')),
                h(Button, { onClick: () => setCreated(null) }, t('btn.close')),
              ),
            )
          : null,
        h(
          'div',
          { className: 'wf-dsh-row', style: { gap: 7, marginBottom: 10 } },
          h('input', { style: { ...inputStyle, flex: '1 1 auto' }, value: name, onChange: (e) => setName(e.target.value), placeholder: t('keys.createPlaceholder'), maxLength: 50 }),
          h(Button, { kind: 'primary', onClick: create, disabled: busy }, busy ? h(Spinner) : null, busy ? t('btn.creating') : t('btn.create')),
        ),
        loading
          ? h('div', { className: 'wf-dsh-label' }, t('loading'))
          : list.length === 0
            ? h('div', { className: 'wf-dsh-label', style: { lineHeight: 1.6 } }, t('keys.empty'))
            : list.map((key) =>
                h(
                  'div',
                  { className: 'wf-dsh-key', key: key.id },
                  h('div', { className: 'wf-dsh-key-name' },
                    h('span', null, key.name),
                    h('span', { className: 'wf-dsh-chip' }, key.status === 'active' ? t('keys.status.active') : t('keys.status.disabled')),
                  ),
                  h('div', { className: 'wf-dsh-mono', style: { marginTop: 4, color: 'var(--dsw-alias-label-secondary)' } }, `${key.prefix}…${key.last4}`),
                  h('div', { className: 'wf-dsh-row', style: { justifyContent: 'space-between', marginTop: 6 } },
                    h('span', { className: 'wf-dsh-label' }, key.lastUsedAt ? `最近使用 ${new Date(key.lastUsedAt).toLocaleString()}` : '尚未使用'),
                    h(Button, { onClick: () => remove(key), disabled: busy, style: { height: 26, fontSize: 11, color: 'var(--dsw-alias-state-error-primary)' } }, t('btn.delete')),
                  ),
                ),
              ),
      );
    }

    function ReadyView({ ctx, t, data, onLogout, onRefresh, onBaseChange, onClose }) {
      const [tab, setTab] = useState('overview');
      const [quick, setQuick] = useState(null);
      const [quickBusy, setQuickBusy] = useState(false);
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState('');
      const base = data.baseUrl || DEFAULT_BASE;

      const refresh = useCallback(async () => {
        try {
          const next = await api(`/api/wanfa/overview?baseUrl=${encodeURIComponent(base)}`);
          setError('');
          onRefresh(next);
        } catch (err) {
          setError(err.message || '刷新失败');
        }
      }, [base, onRefresh]);

      useEffect(() => {
        if (tab === 'overview') refresh();
      }, [tab, refresh]);

      async function quickTest() {
        if (quickBusy) return;
        setQuickBusy(true);
        setQuick(null);
        setError('');
        try {
          const result = await api('/api/wanfa/quick-test', { method: 'POST', body: { baseUrl: base } });
          setQuick(result);
          if (result && result.wallet) onRefresh({ ...data, me: { ...data.me, wallet: result.wallet } });
        } catch (err) {
          setQuick({ ok: false, message: err.message || '测试失败' });
        } finally {
          setQuickBusy(false);
        }
      }

      const me = data.me || {};
      const user = me.user || {};
      return h(
        'div',
        { style: { display: 'flex', flexDirection: 'column', minHeight: 0, flex: '1 1 auto' } },
        h(
          'div',
          { className: 'wf-dsh-head', style: { paddingTop: 11, paddingBottom: 10 } },
          h(Logo, { size: 30 }),
          h('div', { className: 'wf-dsh-title' },
            h('strong', null, data.site && data.site.siteName ? data.site.siteName : t('panel.title')),
            h('span', null, user.email || ''),
          ),
          h('span', { className: 'wf-dsh-chip', style: { marginRight: 2 } }, h(Dot, { tone: 'ok' }), t('status.connected')),
          h(Button, { onClick: refresh, style: { height: 28, padding: '0 8px' } }, '↻'),
          h(Button, { onClick: onLogout, style: { height: 28, padding: '0 8px' } }, t('btn.logout')),
          h(Button, { onClick: onClose, style: { height: 28, padding: '0 9px' }, 'aria-label': t('btn.close') }, '✕'),
        ),
        h(
          'div',
          { className: 'wf-dsh-tabs' },
          ['overview', 'models', 'keys'].map((key) =>
            h('button', {
              key,
              className: 'wf-dsh-tab',
              'data-active': tab === key ? 'true' : 'false',
              onClick: () => setTab(key),
              type: 'button',
            }, t(`tab.${key}`)),
          ),
        ),
        h(
          'div',
          { className: 'wf-dsh-body' },
          h(ErrorBox, { message: error }),
          tab === 'overview'
            ? h(OverviewTab, { ctx, t, data, onQuickTest: quickTest, quick, quickBusy })
            : tab === 'models'
              ? h(ModelsTab, { t, data })
              : h(KeysTab, { t, data, onRefresh: refresh, busy, setBusy, setError }),
        ),
        h(
          'div',
          { className: 'wf-dsh-foot' },
          h('a', { className: 'wf-dsh-link', href: `${base}/console/topup`, target: '_blank', rel: 'noreferrer' }, t('links.topup')),
          h('a', { className: 'wf-dsh-link', href: `${base}/console/docs`, target: '_blank', rel: 'noreferrer' }, t('links.docs')),
          h('a', { className: 'wf-dsh-link', href: `${base}/status`, target: '_blank', rel: 'noreferrer' }, t('links.status')),
          h('span', { style: { marginLeft: 'auto', fontSize: 10, color: 'var(--dsw-alias-label-secondary)' } }, 'OmniCat AI'),
        ),
      );
    }

    function Panel({ ctx, t }) {
      const isOpen = useOpenState();
      const [baseUrl, setBaseUrl] = useState(loadStoredBase);
      const [phase, setPhase] = useState('loading');
      const [data, setData] = useState(null);
      const [error, setError] = useState('');
      const panelRef = useRef(null);

      const loadSession = useCallback(async (base) => {
        setError('');
        try {
          const result = await api(`/api/wanfa/session?baseUrl=${encodeURIComponent(base)}`);
          if (result && result.configured) {
            const overview = await api(`/api/wanfa/overview?baseUrl=${encodeURIComponent(base)}`);
            setData({ ...overview, baseUrl: base });
            setPhase('ready');
          } else {
            setPhase('login');
          }
        } catch (err) {
          setPhase('login');
          setError(err.message || '无法连接站点，请检查地址与网络。');
        }
      }, []);

      useEffect(() => {
        if (!isOpen) return;
        loadSession(baseUrl);
      }, [isOpen, baseUrl, loadSession]);

      useEffect(() => {
        if (!isOpen) return;
        const onKey = (event) => {
          if (event.key === 'Escape') setOpenState(false);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
      }, [isOpen]);

      useEffect(() => {
        if (!isOpen || phase !== 'ready') return;
        const timer = window.setInterval(() => {
          if (document.visibilityState === 'visible') {
            api(`/api/wanfa/overview?baseUrl=${encodeURIComponent(baseUrl)}`)
              .then((next) => setData({ ...next, baseUrl }))
              .catch(() => {});
          }
        }, 30_000);
        return () => window.clearInterval(timer);
      }, [isOpen, phase, baseUrl]);

      function onLoggedIn(result) {
        setBaseUrl(result.baseUrl || baseUrl);
        setData({ ...result, baseUrl: result.baseUrl || baseUrl });
        setPhase('ready');
      }

      async function logout() {
        try {
          await api('/api/wanfa/logout', { method: 'POST', body: {} });
        } catch {
          // ignore
        }
        setData(null);
        setPhase('login');
      }

      function onRefresh(next) {
        setData({ ...next, baseUrl });
      }

      if (!isOpen) return null;
      return h(
        'div',
        { className: 'wf-dsh-layer' },
        h('style', { key: 'style' }, CSS),
        h(
          'section',
          { className: 'wf-dsh-panel', role: 'dialog', 'aria-label': t('panel.title'), ref: panelRef },
          phase === 'ready'
            ? h(ReadyView, {
                ctx,
                t,
                data,
                onLogout: logout,
                onRefresh,
                onBaseChange: setBaseUrl,
                onClose: () => setOpenState(false),
              })
            : h(
                React.Fragment,
                null,
                h(
                  'div',
                  { className: 'wf-dsh-head' },
                  h(Logo),
                  h('div', { className: 'wf-dsh-title' },
                    h('strong', null, t('panel.title')),
                    h('span', null, t('panel.subtitle')),
                  ),
                  h(Button, { onClick: () => setOpenState(false), style: { height: 28, padding: '0 9px' }, 'aria-label': t('btn.close') }, '✕'),
                ),
                phase === 'loading'
                  ? h('div', { style: { padding: 24, textAlign: 'center', color: 'var(--dsw-alias-label-secondary)', fontSize: 12 } }, h(Spinner, { size: 18 }), h('div', { style: { marginTop: 8 } }, t('loading')))
                  : h(LoginView, { ctx, t, initialBase: baseUrl, onLoggedIn }),
              ),
        ),
      );
    }

    function SidebarAction(props) {
      // 组件在 apply 内创建，闭包持有 ctx，避免每次渲染重建。
      const ctx = props.__ctx;
      const t = useT(ctx);
      const isOpen = useOpenState();
      const wide = props.wide !== false;
      return h(
        React.Fragment,
        null,
        h(
          'button',
          {
            type: 'button',
            className: 'wf-dsh-action',
            'data-open': isOpen ? 'true' : 'false',
            'data-rail': wide ? 'false' : 'true',
            title: t('action.title'),
            'aria-label': t('action.title'),
            onClick: () => setOpenState(!isOpen),
          },
          h(Logo, { size: wide ? 20 : 22 }),
          wide ? h('span', { className: 'wf-dsh-action-text' }, t('action.title')) : null,
          wide ? h(Dot, { tone: 'ok' }) : null,
        ),
        h(Panel, { ctx, t }),
      );
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh: ZH, en: EN }));
        const Action = (props) => h(SidebarAction, { ...props, __ctx: ctx });
        ctx.slots.inject('sidebar.footer.action', () =>
          ctx.slots.register({ name: 'sidebar.footer.action', id: 'dsh-omnicat', order: 110, label: 'OmniCat AI' }, Action),
        );
      },
    };
  },
});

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

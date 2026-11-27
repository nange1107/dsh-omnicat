/**
 * 全能猫 AI · DeepSeek Harness 插件（Client 半边）
 *
 * 侧边栏底部一个入口，点开为浮层面板：登录、余额、今日用量、模型分时价、
 * API Key、一键连通性测试。所有网络请求都走 Host 的 /api/wanfa/*，
 * 浏览器不直接接触站点 Cookie。
 */
window.__ModuleLoader__.load({
  id: 'wanfagame-dsh',
  factory(require) {
    const React = require('react');
    const { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } = React;
    const h = React.createElement;

    const NS = 'wanfagame-dsh';
    const DEFAULT_BASE = 'https://wanfagame.com';
    const BASE_KEY = 'wanfagame.dsh.baseUrl';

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
    const OPEN_STORE_KEY = '__wanfaDshOpenStore';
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
            h('div', { className: 'wf-dsh-price' },
              `${t('models.input')} `, h('b', null, price(inPrice)),
              ` · ${t('models.output')} `, h('b', null, price(outPrice)),
              ` · ${t('models.cache')} `, h('b', null, price(cachePrice)),
            ),
            off
              ? h('div', { className: 'wf-dsh-price' },
                  `${t('models.peak')} ${price(peakIn)} / ${price(peakOut)} / ${price(peakCache)}`,
                  ` · ${t('models.offpeak')} ${price(off.input)} / ${price(off.output)} / ${price(off.cache)}`,
                )
              : null,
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
      const [baseUrl, setBaseUrl] = useState(() => {
        try {
          return localStorage.getItem(BASE_KEY) || DEFAULT_BASE;
        } catch {
          return DEFAULT_BASE;
        }
      });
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
          ctx.slots.register({ name: 'sidebar.footer.action', id: 'wanfagame-dsh', order: 110, label: 'OmniCat AI' }, Action),
        );
      },
    };
  },
});

# 全能猫 AI for DeepSeek Harness

把全能猫 AI 的账户能力放进 DeepSeek Harness：不用离开 DSH，就能看余额、查价格、管理 API Key，并做一次真实连通性测试。

## 它解决什么问题

在 DSH 里写代码、跑 Agent 时，经常需要确认「API 还能不能用」「余额还剩多少」「现在是什么价」。切浏览器、登录后台、翻用量页很打断心流。这个插件把最关键的四件事放到侧边栏：

1. 账户是否正常、余额与赠送金还剩多少；
2. 当前是高峰还是空闲时段，DeepSeek / GLM 分别什么价；
3. 当前账号下有哪些 API Key，需要时直接建一个；
4. 一条极短的真实请求，验证 Key、上游、计费链路是否通。

## 界面

![概览](overview.png)

- **总览**：可用余额、本金、赠送金、今日请求/消费、当前计费时段、人工到账承诺与服务时段。
- **模型价格**：DeepSeek 高峰/空闲双价，GLM 固定价；同时显示官方价，便于判断 9 折力度。
- **API Key**：列表、创建、删除；新 Key 只显示一次，直接复制到剪贴板。
- **一键测试**：由服务端创建临时 Key 发起一条短请求，结果里显示模型回复、tokens、费用和余额变化。

![模型价格](models.png)

## 登录与凭据

- 使用全能猫 AI 的注册邮箱 + 密码登录，换取站点会话 Cookie。
- 密码只在本次登录请求中使用，不落盘。
- `wf_session` 会话 Cookie 保存在 DSH 本机 credentials 文件（`wanfa.session`），不上传、不写日志。
- 退出登录会清除本机会话。
- 默认站点 `https://wanfagame.com`，可在登录界面改为自建/测试地址；Host 端要求远程地址必须 HTTPS。

## 数据流

```
DSH 面板
  └─(本机 HTTP) /api/wanfa/*
        └─ Host 插件（校验本机 Host/Origin）
              └─(HTTPS) https://wanfagame.com/api/*
                    ├─ /api/auth/login        登录换 Cookie
                    ├─ /api/me                余额/用户
                    ├─ /api/dashboard         今日/近 7 日用量
                    ├─ /api/public/models     模型与分时价格
                    ├─ /api/keys              Key 列表/创建/删除
                    └─ /api/me/quick-test     真实短请求
```

插件不代理用户的业务请求；你在其他工具里调用全能猫 AI API 时，仍然直接访问 `https://wanfagame.com/v1`。

## 权限与边界

- 只读账户信息 + 创建/删除 Key + 触发一次平台内置的一键测试。
- 不读取 DSH 对话内容，不上传工作区文件。
- 不执行充值、提现、转账；充值仍需打开站点页面。
- 一键测试有频率限制（每分钟 6 次），会产生极少量真实费用。

## 兼容性

- DSH 0.2.x，支持 `sidebar.footer.action`。
- 站点需暴露公开接口：`/api/public/site`、`/api/public/models`、`/api/public/status`、`/api/auth/login`、`/api/me`、`/api/dashboard`、`/api/keys`、`/api/me/quick-test`。
- 默认站点为全能猫 AI；如你是自建站点，在登录页改地址即可。

## 开发

```bash
node --check index.js
node --check client.js
npm pack --dry-run
```

Host 端是纯 ESM，无构建步骤；客户端通过 `window.__ModuleLoader__.load` 注册 slot。样式使用 DSH 的 `--dsw-*` 主题变量，自动适配深浅色。

## License

MIT

# 全能猫 AI · OmniCat AI for DeepSeek Harness

在 DeepSeek Harness 侧边栏里直接查看 **全能猫 AI** 账户余额、赠送金、今日用量、DeepSeek / GLM 分时价格和 API Key，并可以一键做一次真实连通性测试。

> 全能猫 AI：OpenAI 兼容的 DeepSeek / GLM API 中转，按 token 计费，支持人民币充值与赠送金。

![概览](docs/overview.png)

## 功能

- **余额一目了然**：可用余额、本金、赠送金、今日请求与消费。
- **分时价格**：DeepSeek 高峰/空闲时段价格，GLM 固定价；官方价与平台 9 折价对照。
- **API Key 管理**：查看、创建、删除 Key；新建 Key 只展示一次，支持复制。
- **一键测试**：在 DSH 内发起一条极短的真实模型请求，验证 Key、上游与计费链路。
- **快捷入口**：充值、接入文档、服务状态、官网。
- **中英双语**，跟随 DSH 语言设置。

## 安装

插件市场上架后，可在 DSH 的 **Plugins / 插件** 页面搜索 `wanfagame-dsh` 安装。上架前也可以从 GitHub Release 下载预构建包：

1. 打开 [Releases](https://github.com/nange1107/dsh-wanfa/releases)，下载 `wanfagame-dsh-0.1.2.tgz`。
2. 在 DSH 的 **Plugins / 插件** 页面选择「从文件安装」，选中该 `.tgz`。
3. 安装后在左侧边栏底部点击「全能猫 AI」即可打开面板。

本地开发时也可以把本仓库目录直接作为插件安装。

## 使用

1. 打开面板，输入全能猫 AI 的注册邮箱和密码，点击「登录」。
2. 登录成功后，概览页会自动加载余额与今日用量。
3. 在「模型价格」查看当前时段与官方价对照。
4. 在「API Key」创建 Key；完整 Key 只显示一次，请立即复制保存。
5. 点击「一键测试」验证账户与上游是否正常（每分钟最多 6 次，会消耗极少量余额）。

> 登录使用站点账号密码换取会话 Cookie。密码不会保存在本地；只有 `wf_session` 会话 Cookie 存在 DSH 的本地凭据存储中。

## 安全与隐私

- 插件只把登录请求发往你在面板中填写的站点地址（默认 `https://wanfagame.com`），不经过任何第三方。
- Host 端只监听 DSH 本机的 `/api/wanfa/*` 路由，并校验 Host / Origin。
- 会话 Cookie 存放在 DSH 本地 credentials，不写入日志、不返回给网页脚本。
- 不收集对话内容，不上传 DSH 会话数据；一键测试只发送固定提示词，并展示平台返回的用量与费用。

## 本地开发

```bash
# 在本仓库目录
node --check index.js
node --check client.js
npm pack --dry-run
```

本地加载：

- 在 DSH 的 Plugins 页面选择「从文件夹安装」，或
- 通过 DSH 的 `plugin_manager` 以 `install_bundle` 指向本目录。

插件结构：

- `index.js`：Host 端，注册本机 `/api/wanfa/*` 路由并转发到站点 API。
- `client.js`：Web 客户端，注册侧边栏按钮和浮动面板。
- `cordis.patch.yml`：DSH bundle patch。
- `locale/`：中英文文案。
- `docs/`：详情与截图。

## 截图

![模型价格与分时计费](docs/models.png)

## 兼容性

- 站点需提供全能猫 AI 的公开 API（`/api/public/*`、`/api/auth/login`、`/api/me`、`/api/keys`、`/api/me/quick-test`）。
- 需要 DSH 支持 `sidebar.footer.action` slot（当前 0.2.x 版本已支持）。
- 默认站点 `https://wanfagame.com` 可在登录页修改。

## License

MIT

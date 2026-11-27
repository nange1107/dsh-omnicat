# 发布到 dsh-market 的操作清单

## 现状

- 插件已在本地 DSH（desktop profile）安装并验证：
  - 侧边栏入口、登录、余额、模型分时价、Key 列表/创建、一键测试均可用；
  - `npm pack --dry-run` 通过，包名 `dsh-omnicat` 在 npm 上可用（404 未占用）。
- GitHub 仓库：`https://github.com/nange1107/dsh-omnicat`
- 市场 PR：`https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/19190`

## 一次发布需要三件事

1. GitHub 仓库（公开）`https://github.com/nange1107/dsh-omnicat`
2. npm 账号登录（或 `NPM_TOKEN`）
3. 向 `awesome-dsh-plugin` 提 PR 的 GitHub 权限（fork + PR，或 token）

## 步骤

### 1. 推代码

```bash
cd plugins/dsh-omnicat
git add .
git commit -m "feat: dsh-omnicat sidebar plugin for DeepSeek Harness"
git push
```

并确认：

- 仓库 Settings → Topics 添加 `dsh-plugin`；
- `package.json` 的 `repository.url` 指向真实地址；
- README 不包含截图（按当前要求）。

### 2. 发布 npm

```bash
npm login
npm publish
```

发布前会再跑一次：

```bash
npm run check
npm pack --dry-run
```

### 3. 向 awesome-dsh-plugin 提 PR

Fork `awesome-dsh-plugin`，新增一个文件（只加这一个文件，不改 README）：

`data/plugins/nange1107__dsh-omnicat.yml`

模板：

```yaml
name: nange1107/dsh-omnicat
url: https://github.com/nange1107/dsh-omnicat
category: usage
description:
  en: >-
    OmniCat AI sidebar for DeepSeek Harness: balance, gift credit, daily usage,
    peak/off-peak DeepSeek & GLM prices, API keys, and one-click connectivity test.
  zh: >-
    全能猫 AI 的 DeepSeek Harness 侧边栏插件：余额、赠送金、今日用量、
    DeepSeek/GLM 分时价格、API Key 管理与一键连通性测试。
icon: https://raw.githubusercontent.com/nange1107/dsh-omnicat/main/icon.png
tarball: https://github.com/nange1107/dsh-omnicat/releases/download/v0.1.5/dsh-omnicat-0.1.5.tgz
```

要求（市场 CI）：

- 仓库创建满 1 天；
- 有 `dsh.bundle.patch`（本包已满足）；
- 描述与实际功能一致；
- 一个 PR 最多 3 条；
- 加 `dsh-plugin` topic。

## 我需要的权限

任选其一即可继续：

- 在本机执行 `npm login`（或提供 `NPM_TOKEN`）；
- 安装并登录 `gh`，或提供有 `repo` 权限的 GitHub token；
- 或者你手动建好 GitHub 仓库、npm 包后，我继续替你完成市场 PR 文案与校验。

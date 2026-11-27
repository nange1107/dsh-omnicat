# 发布到 dsh-market 的操作清单

## 现状

- 插件已在本地 DSH（desktop profile）安装并验证：
  - 侧边栏入口、登录、余额、模型分时价、Key 列表/创建、一键测试均可用；
  - `npm pack --dry-run` 通过，包名 `wanfagame-dsh` 在 npm 上可用（404 未占用）。
- 当前环境没有 `git` / `gh`，npm 也未登录，因此**不能**直接 push GitHub 或 `npm publish`；这一步需要你提供权限。

## 一次发布需要三件事

1. 一个 GitHub 仓库（公开），例如 `https://github.com/<你的账号>/wanfagame-dsh`
2. npm 账号登录（或 `NPM_TOKEN`）
3. 向 `awesome-dsh-plugin` 提 PR 的 GitHub 权限（fork + PR，或 token）

## 步骤

### 1. 建仓库并推代码

把 `plugins/dsh-wanfa` 整个目录作为仓库根：

```bash
cd plugins/dsh-wanfa
git init
git add .
git commit -m "feat: OmniCat AI sidebar plugin for DeepSeek Harness"
git branch -M main
git remote add origin https://github.com/<owner>/wanfagame-dsh.git
git push -u origin main
```

并确认：

- 仓库 Settings → Topics 添加 `dsh-plugin`；
- `package.json` 的 `repository.url` 改成真实地址；
- README 里的截图路径能正常显示。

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

`data/plugins/<owner>__wanfagame-dsh.yml`

模板：

```yaml
name: <owner>/wanfagame-dsh
url: https://github.com/<owner>/wanfagame-dsh
category: usage
description:
  en: >-
    OmniCat AI sidebar for DeepSeek Harness: balance, gift credit, daily usage,
    peak/off-peak DeepSeek & GLM prices, API keys, and one-click connectivity test.
  zh: >-
    全能猫 AI 的 DeepSeek Harness 侧边栏插件：余额、赠送金、今日用量、
    DeepSeek/GLM 分时价格、API Key 管理与一键连通性测试。
icon: https://raw.githubusercontent.com/<owner>/wanfagame-dsh/main/icon.png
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

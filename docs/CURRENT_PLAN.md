# 当前开发计划

本文只保留阶段级视角。详细功能清单与验收用例以仓库源码、测试和 CI 为准（[README.md](../README.md)、[worker/tests](../worker/tests)、[web/tests](../web/tests)、[.github/workflows/deploy.yml](../.github/workflows/deploy.yml)），避免形成第二套冲突计划。

## Current Phase

“折叠长笔记无限震荡修复、审计问题修复及右侧悬浮回到顶部按钮改造（`e13739a`）”均已完成本地验证并提交推送，交由 Cloudflare Workers Builds 完成生产构建与线上体验验证。

## Goal

保持现有架构与依赖配置稳定，完成本轮修复与页面交互调整同步至 `origin/main`；生产构建由 Cloudflare Workers Builds 完成，折叠滚动表现、右侧回到顶部体验与 Workers AI 效果在实际运行环境中验证。

## Completed

- 此前基线：`096cd99`（核心协作与架构文档基线）→ `2597f3a`（折叠震荡与审计问题修复）。
- 本轮已提交更新（`e13739a`）：
  - 将 `PagedMemoList` 内的 `BackToTop` 调整为右侧固定悬浮胶囊按钮，且在 `window.scrollY > 0` 时立即显示、`scrollY === 0` 时隐藏，输入框保持不吸顶以保留完整阅读空间（`web/src/components/PagedMemoList/PagedMemoList.tsx`、`web/tests/paged-memo-list-back-to-top.test.tsx`）。

## In Progress

- 推送本轮提交至 `origin/main`。

## Remaining

1. 推送后由 Cloudflare Workers Git 集成执行生产构建与部署（D006 / D011），并在实际运行环境中验证长笔记折叠滚动、右侧悬浮回顶体验与 Workers AI 标签建议效果。
2. 后续可选改进（如 `personal_access_tokens` / `shortcuts` 并发保护、SSE 事件广播评估等）按需再议。

## Acceptance Criteria

- 五类核心文件存在，职责清晰，引用路径有效，无同一事实双份维护。
- `git diff --check` 无错误；不修改项目依赖、锁文件或构建配置以适配本地环境。
- 本地轻量验证通过：`npx tsc --noEmit`、`npm test`（53/53）、`npm --prefix web exec tsc -- --noEmit --skipLibCheck`、`npm --prefix web test`（31 文件 175/175）、改动文件 Biome 检查（不要求本地运行 `npm run build:web` / `npm run ci:build`）。
- 提交并推送至 `origin/main` 后，HANDOFF 的 Cross-machine Ready 才允许改为 YES。

## Validation

- Performed：WSL Node v22.23.4 下执行 `npx tsc --noEmit`、`npm test`（53/53，未改后端代码前已通过）、`npm --prefix web exec tsc -- --noEmit --skipLibCheck`、`npm --prefix web test`（31 文件 / 175 用例）、改动文件 Biome 检查与 `git diff --check`。
- Pending：Cloudflare Workers Builds 生产构建与线上实际环境验证。

## Blockers

- 无环境阻塞。

## Next Action

推送 `main` 至 `origin/main` → 核对工作区 CLEAN 且与远端同步 → 在 Cloudflare Workers 运行环境中验证线上构建与页面体验。

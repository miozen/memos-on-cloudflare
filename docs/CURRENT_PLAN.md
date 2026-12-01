# 当前开发计划

本文只保留阶段级视角。详细功能清单与验收用例以仓库源码、测试和 CI 为准（[README.md](../README.md)、[worker/tests](../worker/tests)、[web/tests](../web/tests)、[.github/workflows/deploy.yml](../.github/workflows/deploy.yml)），避免形成第二套冲突计划。

## Current Phase

“折叠长笔记无限震荡修复 + 审计问题修复（关联关系 UID 解析、附件/创建批处理一致性、SSRF 重定向校验、文档漂移同步）”已完成本地验证并提交推送，交由 Cloudflare Workers Builds 完成生产构建与线上实测。

## Goal

保持现有架构与依赖配置稳定，完成本轮修复与接力文档同步至 `origin/main`；生产构建由 Cloudflare Workers Builds 完成，折叠滚动表现与 Workers AI 效果在实际运行环境中验证。

## Completed

- 此前基线：`096cd99`（核心协作与架构文档基线）。
- 本轮已提交修复（`2597f3a`）：
  - 修复 `MemoContent` 折叠测量与标签外移反馈导致的无限震荡及小数像素阈值抖动（`web/src/components/MemoContent/hooks.ts`、`web/tests/memo-tags-position.test.tsx`）。
  - 修复前后端备忘录关联 UID/ID 不匹配、权限/自引用校验及 `COMMENT` 关系误删问题（`web/src/connect.ts`、`worker/src/db/relation.ts`、`worker/src/routes/memos.ts`、`web/tests/memo-connect.test.ts`、`worker/tests/api-fixes.test.mjs`）。
  - 统一附件删除先 D1 `runD1Batch` 后删 R2、补充新建带附件 memo 与评论的 D1 `batch` 原子化，并加固 `linkMetadata` 手动重定向 SSRF 校验（`worker/src/routes/attachments.ts`、`worker/src/db/memo.ts`、`worker/src/routes/memos.ts`、`worker/src/validation.ts`）。
  - 同步 `docs/ARCHITECTURE.md`（D1 `batch` 现状）与 `web/docs/auth-architecture.md`（移除过时 hook 引用）。

## In Progress

- 推送本轮提交至 `origin/main`。

## Remaining

1. 推送后由 Cloudflare Workers Git 集成执行生产构建与部署（D006 / D011），并在实际运行环境中验证长笔记折叠滚动与 Workers AI 标签建议效果。
2. 后续可选改进（如 `personal_access_tokens` / `shortcuts` 并发保护、SSE 事件广播评估等）按需再议。

## Acceptance Criteria

- 五类核心文件存在，职责清晰，引用路径有效，无同一事实双份维护。
- `git diff --check` 无错误；不修改项目依赖、锁文件或构建配置以适配本地环境。
- 本地轻量验证通过：`npx tsc --noEmit`、`npm test`（53/53）、`npm --prefix web exec tsc -- --noEmit --skipLibCheck`、`npm --prefix web test`（30 文件 174/174）、改动文件 Biome 检查（不要求本地运行 `npm run build:web` / `npm run ci:build`）。
- 提交并推送至 `origin/main` 后，HANDOFF 的 Cross-machine Ready 才允许改为 YES。

## Validation

- Performed：WSL Node v22.23.4 下执行 `npx tsc --noEmit`、`npm test`（53/53）、`npm --prefix web exec tsc -- --noEmit --skipLibCheck`、`npm --prefix web test`（30 文件 / 174 用例）、改动文件 Biome 检查与 `git diff --check`。
- Pending：Cloudflare Workers Builds 生产构建与线上实际环境验证。

## Blockers

- 无环境阻塞。

## Next Action

推送 `main` 至 `origin/main` → 核对工作区 CLEAN 且与远端同步 → 在 Cloudflare Workers 运行环境中验证长笔记滚动体验与 Workers AI 效果。

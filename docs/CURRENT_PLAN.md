# CURRENT_PLAN.md

## 当前阶段

- 阶段：日常 UI 与交互优化（Memos on Cloudflare Workers）
- 目标：将右下角浮动回到顶部按钮优化为紧凑纯向上箭头图标，并在其上方新增快速记录按钮（仅在存在笔记编辑器时显示），仅在页面向下滚动后出现（`scrollY > 0`）。

## 本次已完成

- 精简 [PagedMemoList.tsx](file:///wsl.localhost/Ubuntu/home/mio/projects/memos-on-cloudflare/web/src/components/PagedMemoList/PagedMemoList.tsx) 中的 `BackToTop` 浮动操作区：
  - 回到顶部按钮改为紧凑纯向上箭头图标（`ArrowUpIcon`，`h-9 w-9` 圆形按钮），去掉“回到顶部”文字；
  - 在回到顶部上方新增快速记录按钮（`SquarePenIcon`，`h-9 w-9` 圆形按钮，仅当 `showMemoEditor` 为 `true` 时传入 `onQuickRecord` 并显示），点击后平滑滚动至顶部并聚焦 `MemoEditor` 文本框（`preventScroll: true`）；
  - 页面未向下滚动（`scrollY <= 0`）时保持隐藏，向下滚动（`scrollY > 0`）后出现。
- 更新单元测试 [paged-memo-list-back-to-top.test.tsx](file:///wsl.localhost/Ubuntu/home/mio/projects/memos-on-cloudflare/web/tests/paged-memo-list-back-to-top.test.tsx)，验证 `scrollY === 0` 隐藏、`scrollY > 0` 展示紧凑圆形按钮（`h-9` 且无文字）以及点击触发 `onQuickRecord` 与 `window.scrollTo({ top: 0, behavior: "smooth" })`。
- 代码提交：`4e44994918f3bcda1695fd381522d0c20437665c`（`4e44994`）。

## 验收口径与最新验证结果

- `npm --prefix web exec tsc -- --noEmit --skipLibCheck`：通过（WSL Node `v22.23.4`）
- `npm --prefix web test`：通过（`31` 个测试文件，`175` 条测试通过）
- `npx biome check src/components/PagedMemoList/PagedMemoList.tsx tests/paged-memo-list-back-to-top.test.tsx`（于 `web/` 下）：通过（`Checked 2 files in 19ms. No fixes applied.`）
- `git diff --check`：通过
- 注：本地未执行前端生产构建（遵循 [DECISIONS.md](docs/DECISIONS.md) D006 / D011，生产构建由 Cloudflare Workers Builds 完成）。

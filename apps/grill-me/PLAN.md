# 烤一烤 · Grill-Me

## Goal

One person can turn a vague product idea into a short PRD by answering or pruning a visible requirements tree, one breadth-first layer at a time, with no model API and no API key.

Source: Kasong on Grill-Me as BFS alignment over a requirements tree, then prune and export a PRD. Primary post: https://x.com/kasong2048/status/2100509534880137457. The earlier note on Design Tree versus brainstorming: https://x.com/kasong2048/status/2075425094915252235.

## Single-user MVP

Ships:

- A start screen where the idea is one sentence (plus three examples).
- A fixed requirements tree: 想法, then six sibling branches (用户, 问题, 成功标准, 主路径, 不做, 约束). Answering a branch queues one follow-up that quotes the answer. Follow-ups stay locked until every node on the current depth is answered or pruned.
- The whole current layer is visible at once. The tree shows 当前, 已记下, 下一层, and 已剪枝, and grows when an answer queues a child.
- Prune drops a node and its descendants out of later questions and out of the requirement sections. Undo restores the previous tree.
- Export a short Markdown PRD: preview, copy, and download. Partial trees export as a draft and list what is still open.
- UI copy is Simplified Chinese. Session lives in `localStorage`.

Explicitly out:

- Any paid or hosted model, AFK grill loop, or pasted API key. The source post's unattended loop needs a model and a real project corpus; this cut is the interactive BFS the post says Grill-Me already is.
- Accounts, collaboration, a server, drag-and-drop reparenting, a mind-map canvas.
- Generating a replacement question after a prune. Re-align in this cut means undo, or keep walking what remains.
- A third question layer. Two layers are enough to show the lock and the unlock.

## Tasks

1. Scaffold a self-contained Vite + React + TypeScript app, then shadcn, before feature code.
2. Pure interview engine and PRD writer, with tests for the frontier, the lock, prune, and the draft.
3. Start screen, current-layer cards, and the growing tree.
4. Undo, `localStorage`, and PRD preview / copy / download.
5. Run the dev server, walk the flow in a browser, and keep a screenshot and a video under `docs/`.

## Stack

- Vite + React + TypeScript, from `bunx create-vite` with `--no-immediate`. One screen does not need a server. Next.js and TanStack Start would add one this demo never calls.
- Bun, with `bunfig.toml` `[install] minimumReleaseAge = 259200` written before `bun install` or `bun add`.
- shadcn/ui on Base UI, preset Mist Slate (`b5xdXFaNc`): Sera, monochrome, square, Instrument Sans. Serif display faces do not cover Chinese, so the UI font stack falls forward to WenQuanYi Micro Hei. Components added only as the screens need them: button, card, textarea, badge, separator, scroll-area, dialog.
- The tree is nested lists and cards, not react-arborist or a flow canvas. Rows change height, the PRD is a walk of the same objects, and a dozen nodes do not need virtualization.
- Question copy is a template table in the app. No library encodes this tree.

## Testing and hooks

`bun test` covers the interview and PRD functions only. No git hooks. No component test runner.

## Deferred

- Model-written questions and the AFK loop from the source post, until a demo can ship a keyless provider.
- Mind map, drag reparent, accounts, and a third layer.
- Cloudflare and any repo-root workspace file. This app stays self-contained under `apps/grill-me/`.

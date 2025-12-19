# respond-io-task

Modern Vue 3 + Vite playground that recreates a flow-builder experience similar to respond.io. It renders API payloads as Vue Flow diagrams, provides custom node editors, and now includes undo/redo history with Nuxt UI toasts.

![Flow builder screenshot](src/assets/images/respond-io-geekmaros.png)

## Table of Contents

1. [Stack](#stack)
2. [Getting Started](#getting-started)
3. [Available Commands](#available-commands)
4. [Project Overview](#project-overview)
5. [Design Decisions](#design-decisions)
6. [Testing](#testing)

## Stack

- **Vue 3 + `<script setup>`** for the UI layer.
- **Vite** dev server/bundler.
- **Vue Flow** (`@vue-flow/core`) to render and manage the node graph.
- **Nuxt UI** components (e.g., `UButton`, `UTooltip`, `USelect`).
- **Pinia** for global state (open node + slide-over state).
- **Vitest + Vue Test Utils** for unit tests.

## Getting Started

Prerequisites:

- Node.js ≥ 20.19 (or >= 22.12) as defined in `package.json`.
- npm ≥ 10.

Install dependencies:

```bash
npm install
```

Start the dev server (Vite + HMR):

```bash
npm run dev
```

The app is served at `http://localhost:5173` by default.

## Available Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server with hot reloading. |
| `npm run build` | Type-check then bundle for production (calls `npm run type-check` and `npm run build-only`). |
| `npm run preview` | Preview the production build locally. |
| `npm run type-check` | Run `vue-tsc --build`. |
| `npm run test:unit` | Execute Vitest + Vue Test Utils specs (`*.spec.ts`). |
| `npm run lint` | Run ESLint (`eslint . --fix --cache`). |
| `npm run format` | Format `src/` with Prettier. |

## Project Overview

Key directories:

- `src/components/canvas/FlowCanvas.vue` – Vue Flow wrapper, layout controls, and undo/redo toolbar.
- `src/features/flow` – Flow-specific logic:
  - `useLayout.ts` uses Dagre to position nodes horizontally/vertically by request.
  - `flow.mapper.ts` converts API payloads into Vue Flow nodes/edges.
  - `useFlowHistory.ts` maintains undo/redo stacks and is consumed by `FlowPage`.
- `src/components/editors` – Node editor components (Send Message, Business Hours, Add Comment) used in the slide-over.
- `src/services/flow.services.ts` – Fake API service with caching to mimic CRUD operations.
- `src/stores/flow.ts` – Pinia store to track the active node and slide-over state.
- `src/views/FlowPage.vue` – Page-level orchestration (queries, editor modal, history toasts).

The API payload (S3 JSON) is fetched once and cached in memory so downstream mutations feel instantaneous. Edges default to Vue Flow’s `smoothstep`, but the app also registers a custom orthogonal edge component if you want to use it.

## Design Decisions

1. **Undo/Redo history with Nuxt UI toasts**: Instead of modal confirmations, the app records delete/update actions and surfaces a toast with an “Undo” CTA. This mirrors common productivity apps and reduces accidental deletes.

2. **Flow layout abstraction**: `useLayout` accepts nodes, edges, and a direction flag, and returns a new set of positioned nodes. It uses Dagre to keep connectors clean, ensuring fewer bends.

3. **Composable-driven data layer**: Mutations are wrapped in `useFlowQuery.ts` (TanStack Query). The view watches `nodeId` route params to keep the slide-over in sync.

4. **Editor components emit `change` + `validation` events**: Each node editor is self-contained; they emit payload updates and validation states back to the parent slide-over so the save button can enforce constraints.

5. **Testing hooks**: Certain components expose internal refs (`defineExpose`) to facilitate unit tests for composables and editors without relying on DOM hacks.

6. **Flow service cache**: `flow.services.ts` caches the fetched flow to avoid refetching the S3 payload and to mimic server persistence of CRUD actions.

## Testing

Vitest is configured through `vitest.config.ts` + Vue Test Utils. Specs live next to their features in `src/**/__tests__`.

Examples:

- `src/services/__tests__/flow.services.spec.ts` – exercises caching, CRUD mutations, and error toasts.
- `src/features/flow/__tests__/useLayout.spec.ts` – mocks Dagre + Vue Flow to ensure positions and handle directions are set correctly.
- `src/components/editors/__tests__/*.spec.ts` – each node editor is validated for `@change` payloads, validation behavior, and button interactions.
- `src/features/flow/__tests__/useFlowHistory.spec.ts` – validates the undo/redo stack logic.

Run the full suite:

```bash
npm run test:unit
```

The test runner automatically stubs Nuxt UI + Vue Flow internals, so no additional tooling is necessary. If you add new components or composables, colocate corresponding specs in a nearby `__tests__` directory to keep coverage high.

---

For any contributions: follow the established linting/formatting rules, make sure `npm run test:unit` passes, and document noteworthy changes here to keep future developers productive. Happy building!

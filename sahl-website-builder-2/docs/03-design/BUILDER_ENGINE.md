# Builder Engine Documentation

## Overview
The `builder-engine` package provides the foundational architecture for the visual website builder. It is entirely framework-agnostic, handling strict JSON mutations, validation pipelines, and complex user interactions (undo, redo, clipboard) completely independently of React, Canvas rendering, or UI components.

## Location
`packages/builder-engine`

## Core Architecture

### Mutation & Transactions
- **`JSONMutationEngine`**: The central store and manipulator for the `BuilderNode` tree (Websites, Pages, Sections, Blocks). All changes route through this engine.
- **`TransactionManager`**: Provides atomic batching for operations. Used for dragging multiple nodes, resizing, or complex composite commands, ensuring they can be committed as a single entity or rolled back safely.

### Commands & History
- **`Command`**: An interface abstracting actions (`execute`, `undo`, `serialize`) for structural consistency. Serializability allows for future collaborative editing payloads.
- **`HistoryManager`**: Manages the undo/redo stacks. Uses the Command pattern to traverse forwards and backwards through structural or stylistic mutations.

### User Interaction Managers
- **`SelectionManager`**: Maintains the state of selected nodes (single or multi-select), notifying subscribers on changes.
- **`ClipboardManager`**: Handles deep cloning of `BuilderNode` payloads for copy, duplicate, and paste actions. Re-generates `crypto.randomUUID()` values on paste to prevent duplicate node IDs.
- **`DirtyStateManager`**: Tracks unsaved mutations (`markDirty`, `markClean`) to fuel auto-save indicators or before-unload browser warnings.

### Validation & Plugins
- **`ValidationPipeline`**: A robust rules engine (`ValidationRule`) that checks node boundaries, required fields, and structural limits before committing transactions.
- **`BuilderEvents`**: An internal PubSub system (`BuilderEventEmitter`) that broadcasts normalized events (e.g., `NODE_ADDED`, `SELECTION_CHANGED`).
- **`PluginContract`**: Defines how external plugins can inject behaviors, add validation rules, or hook into the `BuilderEventEmitter` and `SelectionManager`.

## Constraints Met
- **Framework Independent**: No React (`.tsx`) files exist in the engine. It relies purely on vanilla TypeScript map operations, event emitters, and strict typing.
- **No UI implementation**: The package exposes APIs for UI components to consume, but contains zero UI itself.

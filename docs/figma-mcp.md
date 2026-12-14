# Figma MCP — Design ↔ Code Workflow

This document describes how the Figma MCP server is used in the awake-ui project to
move components between code and design. Two workflows are covered: pushing live
Storybook stories **into Figma** (code → Figma) and creating or reading Figma
components **from Figma into code** (Figma → code).

Code Connect is **not** used in this project.

---

## Setup

### 1. Connect the MCP server

The project root contains `.mcp.json` which registers the Figma MCP server for Claude Code:

```json
{
  "mcpServers": {
    "figma": {
      "type": "http",
      "url": "https://mcp.figma.com/mcp"
    }
  }
}
```

Run `claude` from the project root; it picks up `.mcp.json` automatically.

### 2. Authenticate

The Figma MCP uses OAuth — no token is stored in the repository. Claude Code will prompt
for browser-based authentication on first use.

### 3. Target file

The design file used in this project:
`https://www.figma.com/design/pXxc2KDeuYip30PRYweZ8X/Awake-ui`

---

## Workflow 1 — Code → Figma (Storybook captures)

This workflow captures rendered Storybook stories as editable Figma layers.

### How it works

1. Add the Figma capture script to Storybook's preview `<head>`:

   ```html
   <!-- .storybook/preview-head.html -->
   <script src="https://mcp.figma.com/mcp/html-to-design/capture.js" async></script>
   ```

2. Use the `generate_figma_design` MCP tool. It returns a one-time capture URL.
3. Open the Storybook iframe URL with the capture hash appended. The script submits the
   rendered DOM to Figma.
4. Poll `generate_figma_design` with the returned `captureId` until status is `completed`.

### Capture URL format

```
http://localhost:6006/iframe.html?id=<story-id>&viewMode=story
  #figmacapture=<captureId>
  &figmaendpoint=<encoded-endpoint>
  &figmadelay=1500
```

`figmadelay` (ms) gives React time to hydrate before the DOM is serialised.

### Capturing open portal states (Select, Menu)

Base UI renders Select and Menu popups via `document.body` portals — they are only in the
DOM when open. To capture the open state:

1. Temporarily add `defaultOpen` to the story's root component.
2. Capture.
3. Revert immediately — do not commit with `defaultOpen`.

### Removing the capture script

Remove `.storybook/preview-head.html` after all captures are done. It loads an external
script on every Storybook page load, which is wasteful during normal development.

### Limitations

- **Background tab throttling** — Opening 6+ capture tabs at once causes the browser to
  throttle JS in background tabs, leaving them stuck in `pending`. Open one tab at a time.
- **Captures are single-use** — Each `captureId` can only be submitted once. If a capture
  fails, generate a new ID.
- **Output is flat frames** — The result is raw HTML-to-frame, not design-system component
  instances. Use captures as pixel-perfect references, not as the source of truth.

---

## Workflow 2 — Figma → Code (example: Textarea)

This workflow creates a component in Figma via MCP, then reads its properties back into
code to implement the React component.

### Prompts used

**Create in Figma:**

> Using the Figma MCP, create a Textarea component in this file. Use the Input already
> in the file as a reference for border, radius, font, and colors, and check the tokens
> in `src/theme.css`. Create three states as variants: default with placeholder, filled,
> and disabled, each with a label. Place in a free area without altering existing content.

**Implement in the library:**

> Read the Textarea component via MCP and implement it in the lib. Follow all steps in
> CLAUDE.md's "Adding a new component": index.tsx, styles.css, tsup config, package.json
> exports, Storybook stories with argTypes (English), MDX, playground, README, CLAUDE.md
> table, apps/docs page + route + sidebar, pnpm build.

---

### Step 1 — Create the component in Figma

A `use_figma` call created a component set named Textarea with three variants
(State=Default, State=Filled, State=Disabled). Each is 240 px wide, with a label
and a 96 px textarea box, using auto layout.

---

### Step 2 — Read the component

After creation, a `use_figma` call read the box properties to confirm values before
implementing the CSS:

```js
await figma.setCurrentPageAsync(figma.root.children[0]);
const set = await figma.getNodeByIdAsync('71:14');
const results = [];
for (const variant of set.children) {
  const box = variant.findOne(n => n.name === 'Textarea');
  const text = box ? box.findOne(n => n.type === 'TEXT') : null;
  results.push({
    state: variant.name,
    padding: box
      ? { t: box.paddingTop, r: box.paddingRight, b: box.paddingBottom, l: box.paddingLeft }
      : null,
    cornerRadius: box?.cornerRadius,
    strokeWeight: box?.strokeWeight,
    opacity: box?.opacity,
    fontSize: text?.fontSize,
    lineHeight: text?.lineHeight,
  });
}
return results;
```

Values extracted:

| Property | Figma value | CSS token |
|---|---|---|
| Border radius | 6 px | `--radius-awake-md` |
| Border | 1 px solid | `--color-awake-border` |
| Padding | 12 px / 14 px | hardcoded `0.75rem 0.875rem` |
| Font size | 14 px | `0.875rem` |
| Line height | 20 px | `1.25rem` |
| Disabled opacity | 0.5 on box | `:disabled { opacity: 0.5 }` |

---

### Step 3 — Files generated

Following the "Adding a new component" checklist from `CLAUDE.md`:

| File | Action |
|---|---|
| `src/textarea/index.tsx` | Created — native `<textarea>`, no Base UI primitive |
| `src/textarea/styles.css` | Created — semantic tokens throughout |
| `src/textarea/textarea.stories.tsx` | Created — Default (with `play`), Filled, Disabled, WithRows |
| `src/textarea/textarea.mdx` | Created — Canvas, Controls, ArgTypes in English |
| `src/styles.css` | Added `@import './textarea/styles.css'` |
| `tsup.config.ts` | Added `textarea` entry |
| `package.json` | Added `./textarea` export |
| `playground/src/App.tsx` | Added Textarea section |
| `README.md` | Added `### Textarea` usage section |
| `CLAUDE.md` | Added row to component table |
| `apps/docs/src/pages/components/TextareaPage.tsx` | Created |
| `apps/docs/src/App.tsx` | Added route `/docs/components/textarea` |
| `apps/docs/src/components/Sidebar.tsx` | Added sidebar entry |
| `apps/docs/src/pages/Home.tsx` | Updated component count 39 → 40 |

---

### Step 4 — What required manual adjustment

| Item | Figma | Implemented | Reason |
|---|---|---|---|
| Height | 96 px fixed | `min-height: 6rem` + `resize: vertical` | Fixed height with no resize is poor UX |
| Width | 240 px fixed | `width: 100%` | Canvas demo size, not a design constraint |
| Label | Embedded documentation label | External via `Field.Label` | Matches the library's Field pattern |

---

## Interaction tests in stories

Stories use `play` functions for interaction tests. Import test utilities from
`storybook/test` (the `storybook` package, not `@storybook/test`):

```ts
import { expect, within, userEvent } from 'storybook/test';
```

`@storybook/test` is not in the explicit dependency list and Rolldown fails to resolve it
in the Vercel Storybook build. `storybook/test` is a named export of the `storybook`
package, which is already installed, and resolves correctly in both dev and production
builds.

---

## General limitations

- **No Code Connect** — Components are not linked back to Figma via Code Connect. Inspect
  panels show raw CSS, not library import paths.
- **Dark mode not visible in captures** — Storybook stories render in light mode by default.
  Dark mode tokens are correct in code but not reflected in Figma.
- **Captures drift** — Figma layers captured from Storybook are static snapshots. Any
  subsequent code change is not reflected in Figma until a new capture is made.
- **Portal components require extra steps** — Any Base UI component that renders into a
  portal (Select, Menu, Combobox, Tooltip, …) needs `defaultOpen` to be captured in its
  open state, then reverted before committing.

# awake-ui — Claude Code context

React component library published to npm as `@awakr/awake-ui`.
Monorepo managed with **pnpm workspaces**.

## Structure

```
awake-ui/
├── src/                  # Library source
│   ├── theme.css         # Design tokens (@theme block — raw scales + semantic layer)
│   ├── dark-theme.css    # Dark mode overrides (semantic tokens only)
│   ├── styles.css        # Entry CSS (imports theme.css + all component CSS)
│   ├── <component>/
│   │   ├── index.tsx
│   │   ├── styles.css
│   │   ├── <component>.stories.tsx
│   │   └── <component>.mdx
│   └── global.d.ts       # CSS module declarations
├── dist/                 # Build output (committed — published to npm)
├── playground/           # Vite app for manual testing (workspace: *)
│   └── src/App.tsx       # Showcases all components
├── package.json
├── tsup.config.ts        # JS bundler config
└── .storybook/           # Storybook config
```

## Commands

Run all commands from the **monorepo root** (`awake-ui/`).

| Task | Command |
|---|---|
| Build everything | `pnpm build` |
| Build JS only | `pnpm build:js` |
| Build main CSS | `pnpm build:css` |
| Copy dark-theme CSS | `pnpm build:dark-css` |
| Storybook dev | `pnpm storybook` |
| Playground dev | `pnpm --filter playground dev` |

> `build:dark-css` uses `cp` (not tailwindcss) because `dark-theme.css` contains only CSS custom properties — no Tailwind utilities.

## Architecture decisions

### Token system
Two-layer approach in `src/theme.css`:
1. **Raw scales** — full color palettes (`--color-awake-primary-*`, `--color-awake-neutral-*`)
2. **Semantic tokens** — what components actually reference (`--color-awake-brand`, `--color-awake-surface`, etc.)

Components **must** reference semantic tokens, never raw scales directly. This keeps customization simple: consumers override only semantic tokens.

### Dark mode
Centralized in `src/dark-theme.css` — a single file that overrides the semantic tokens. No `[data-theme="dark"]` blocks inside individual component CSS files.

### Component patterns
- **Compound components** — Dialog, Select, Table, Field, Tooltip, Switch, Tabs, Accordion, Progress, Slider, NumberField all use the `{ Root, Trigger, … }` object export pattern.
- **`render` prop** — unstyled wrappers (Dialog.Trigger, Dialog.Close, Tooltip.Trigger) use Base UI's `render` prop for composition. They carry no visual style of their own.
- **CSS variable fallback** — components use `var(--awake-component-prop, var(--color-awake-semantic-token))` to allow per-instance overrides without losing the theme default.
- **`clsx`** — used for all className merging. No `cn()` utility.

### Styling
- Tailwind CSS v4 (`@theme {}` block, not `tailwind.config.js`)
- No `@apply` — explicit CSS properties only
- All class names are namespaced: `.awake-<component>-<element>`

### Storybook documentation (MDX)
Each component has a `<name>.mdx` file. Rules:
- Import from `@storybook/addon-docs/blocks` (not `@storybook/blocks`).
- Use `<Canvas of={Stories.X} />` for live previews.
- Use `<Controls of={Stories.X} />` for the interactive props panel.
- Use `<ArgTypes of={Stories} />` for the static props table.
- **Do not use `tags: ['autodocs']`** in stories files that already have an MDX — it causes conflicts.
- `<ArgTypes>` requires either `Meta<typeof Component>` or explicit `argTypes` in the meta object. For compound components (which use `Meta` without a generic type), always define `argTypes` explicitly in the stories file.
- All MDX section headings and `argTypes` descriptions must be in **English**.

## Adding a new component

1. Create `src/<name>/index.tsx` and `src/<name>/styles.css`
2. Add `import './styles.css'` inside `index.tsx`
3. Add the entry to `tsup.config.ts` (`entry` array)
4. Add the export to `package.json` (`exports` map)
5. Import the component CSS in `src/styles.css`
6. Create `src/<name>/<name>.stories.tsx` — include explicit `argTypes` in the meta (all props documented)
7. Create `src/<name>/<name>.mdx` — use `<Canvas>`, `<Controls>`, `<ArgTypes>`
8. Add the component to `playground/src/App.tsx`
9. Add a section to `README.md` with usage examples (required — this is the npm documentation)
10. Add a row to the components table in `CLAUDE.md`
11. Add a page to `apps/docs/src/pages/components/` and register it in the sidebar
12. Run `pnpm build` and verify `dist/` output

> Any addition, edit or removal of a component must update: `README.md`, `argTypes` in the stories file, and this `CLAUDE.md` components table.

## Figma

The project uses the Figma MCP server (`https://mcp.figma.com/mcp`, registered in `.mcp.json`)
to push Storybook stories into Figma and to read Figma components into code.
See `docs/figma-mcp.md` for the full workflow and known limitations.

### Rules when working with Figma

- **Source values from the codebase** — take color, radius and spacing values from `src/theme.css`
  and the existing Input styles when creating Figma components.
- **Reuse existing components** — before creating a new Figma component, check whether a matching
  one already exists in the file. Modify in-place rather than duplicating.
- **Follow "Adding a new component"** — whenever a Figma component is read into code, all steps in
  the checklist above must be completed (stories, MDX, playground, README, docs page, build).
- **Revert `defaultOpen` before committing** — portal-based components (Select, Menu, Combobox, etc.)
  require `defaultOpen` on the story to capture the open state in Figma. Remove it immediately
  after capturing; never commit a story with `defaultOpen`.
- **Import test utilities from `storybook/test`**, not `@storybook/test` — the latter is not in
  the explicit dependency list and Rolldown fails to resolve it in the Vercel build.
  `storybook/test` is a named export of the `storybook` package already installed.

## What not to touch

- **`dist/`** — generated by build; only commit after running `pnpm build`
- **Raw scale tokens** in `theme.css` — change semantic tokens instead
- **`sideEffects`** in `package.json` — must list `dist/style.css` and `dist/dark-theme.css` so bundlers don't tree-shake them

## Components added (2025)

| Component | Entry | Description |
|---|---|---|
| `Avatar` | `src/avatar/index.tsx` | Profile image with initial fallback |
| `Badge` | `src/badge/index.tsx` | Status label (default/success/warning/error/info) |
| `Card` | `src/card/index.tsx` | Compound: Root/Header/Title/Description/Content/Footer |
| `Checkbox` | `src/checkbox/index.tsx` | Controlled checkbox; `checked` accepts `boolean \| 'mixed'` for indeterminate |
| `Toast` | `src/toast/index.tsx` | Temporary notifications via Provider + useToast hook |
| `BottomNav` | `src/bottom-nav/index.tsx` | Fixed bottom bar (Root + Item) for mobile |
| `WeekStrip` | `src/week-strip/index.tsx` | 7-day week selector strip |
| `Table.SearchBar` | `src/table/index.tsx` | Controlled search input passed via `searchBar` prop on `Table.Root`; consumer owns state and filter logic |
| `Input` | `src/input/index.tsx` | Standalone text input with size variants (sm/md/lg) |
| `Toggle` | `src/toggle/index.tsx` | Pressable toggle button with size variants; `defaultPressed` / `pressed` / `onPressedChange` |
| `Collapsible` | `src/collapsible/index.tsx` | Compound: Root/Trigger/Panel — single expandable section |
| `RadioGroup` | `src/radio-group/index.tsx` | Compound: Root/Item — accessible radio group built on Base UI radio primitives |
| `ScrollArea` | `src/scroll-area/index.tsx` | Compound: Root/Viewport/Scrollbar/Thumb — custom-styled scrollable area |
| `Popover` | `src/popover/index.tsx` | Compound: Root/Trigger/Portal/Backdrop/Positioner/Popup/Title/Description/Close/Arrow |
| `Drawer` | `src/drawer/index.tsx` | Compound built on Dialog; Popup has `side` prop: `left` \| `right` (default) \| `bottom` \| `top` |
| `PreviewCard` | `src/preview-card/index.tsx` | Compound: Root/Trigger/Portal/Positioner/Popup/Arrow — link hover preview |
| `Combobox` | `src/combobox/index.tsx` | Compound: Root/InputGroup/Input/Trigger/Portal/Positioner/Popup/Item/Empty/Group/GroupLabel |
| `Menu` | `src/menu/index.tsx` | Compound: Root/Trigger/Portal/Positioner/Popup/Item/CheckboxItem/RadioGroup/RadioItem/Separator/Group/GroupLabel/SubmenuTrigger |
| `ContextMenu` | `src/context-menu/index.tsx` | Compound: Root/Trigger/Portal/Positioner/Popup/Item/Separator/Group/GroupLabel |
| `NavigationMenu` | `src/navigation-menu/index.tsx` | Compound: Root/List/Item/Trigger/Link/Portal/Positioner/Popup/Viewport/Arrow |
| `Menubar` | `src/menubar/index.tsx` | Compound: Root wraps Base UI Menubar; Menu/Trigger/Portal/Positioner/Popup/Item/Separator/GroupLabel delegate to @base-ui/react/menu |
| `VirtualList` | `src/virtual-list/index.tsx` | Virtualized list via @tanstack/react-virtual + ScrollArea; props: items, itemHeight, renderItem, height, overscan |
| `FileUpload` | `src/file-upload/index.tsx` | Compound: Root/Dropzone/FileList — drag & drop + click-to-select with image thumbnail preview; props: multiple, accept, maxSize, onChange, disabled |
| `Textarea` | `src/textarea/index.tsx` | Multi-line text input; mirrors Input tokens (border, radius, focus ring, disabled); `rows` prop controls initial height |

# Website Creator

Current milestone tag: **MVP 0.99**

A local, responsive WYSIWYG website builder focused on:
- fast section-based visual editing
- clean responsive output
- reusable blocks/templates
- one-click export to production-ready static HTML

## Current Features (implemented)
- 3-panel editor (Blocks / Canvas / Properties)
- Device preview modes: Desktop / Tablet / Mobile
- Add, select, duplicate, remove, and reorder sections
- Inline editing of section title + body
- Per-section style controls:
  - background color
  - text color
  - vertical padding
  - text alignment
  - heading/body size scaling
- Project persistence:
  - auto-save/load to localStorage
  - Save + Reset actions
  - Backup JSON / Restore JSON (paste)
  - Import File for `.json` project files (with extension check + section count feedback)
  - Header action buttons include hover tooltips for faster discoverability (including Export and Reset)
- Templates:
  - Landing Page (5 sections)
  - Portfolio (4 sections)
- Export:
  - one-click **Export Website** (static responsive HTML file)
  - export filename auto-derived from project name (e.g., `my-website.html`)
- Keyboard shortcuts:
  - Ctrl/Cmd+S save
  - Ctrl/Cmd+Shift+S download project JSON backup
  - Ctrl/Cmd+D duplicate selected section
  - Ctrl/Cmd+E export website HTML
  - Ctrl/Cmd+I open JSON import file picker
  - Alt+R reset project (with confirmation)
  - Alt+1 / Alt+2 / Alt+3 switch preview mode (desktop/tablet/mobile)
  - Alt+0 toggle editor theme (dark/light)
  - Alt+M focus/select project name field
  - Alt+N add a new Hero section
  - Alt+L apply Landing template
  - Alt+P apply Portfolio template
  - Alt+F focus/select section title field in Properties panel
  - Alt+B focus/select section body field in Properties panel
  - Alt+↑ / Alt+↓ move selected section up/down
  - Delete/Backspace remove selected section (when not typing)
  - While typing in inputs/textareas, Alt shortcuts and non-save Ctrl/Cmd shortcuts are ignored to prevent accidental actions

## How to run
```bash
cd "Useful/Website Creator"
npm install
npm run dev
```

Build production bundle:
```bash
npm run build
```

## Quick use flow
1. Set a Project Name in header (80-char max) and confirm section count in header.
2. Add blocks or apply a template.
3. Click a section and tweak content/styles in Properties.
4. Use preview mode toggle to sanity check responsiveness.
5. Click **Export Website** to download a static HTML output.

## Notes
- This version is block/section-oriented (fast and stable).
- Next major upgrade path: richer components and multi-page project support.

## QA Status
- Latest build status: passing (`npm run build`)
- Shortcut/help text parity: aligned with current implementation
- Header action buttons include tooltip + aria-label coverage for accessibility/discoverability
- Save, Export, Download JSON, Import File, Reset, template-apply actions, Hero add action, project-name focus, and title/body focus fields expose `aria-keyshortcuts` metadata for assistive-tech shortcut discoverability
- Section count indicator is announced politely (`aria-live`) for assistive tech updates
- Save/status message line is exposed as a polite live status region (`role="status"`, `aria-live`)
- Project name input, section title/body editors, color pickers, sizing/padding sliders, and section metadata readouts include explicit aria-label coverage for screen readers
- Preview/theme toggles, block-add/template actions, text-align controls, section move/duplicate/remove controls, and canvas section cards include explicit aria-labels for screen readers
- Canvas section cards now expose selected state via `aria-pressed` for assistive technology context
- Exported HTML now includes generator/version comment for traceability (`Website Creator MVP 0.99`)

## Release Checklist
- [x] Build passes
- [x] Keyboard shortcuts documented
- [x] Import/export flows verified
- [x] Accessibility labels added for primary controls
- [x] Final smoke check completed (build + dist artifact presence)
- [ ] Final user sign-off

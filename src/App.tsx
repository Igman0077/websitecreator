import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'

type DeviceMode = 'desktop' | 'tablet' | 'mobile'
type BlockType = 'hero' | 'features' | 'testimonials' | 'cta' | 'footer'

type TextAlign = 'left' | 'center' | 'right'

type PageBlock = {
  id: string
  type: BlockType
  title: string
  text: string
  backgroundColor?: string
  textColor?: string
  paddingY?: number
  textAlign?: TextAlign
  headingScale?: number
  bodyScale?: number
}

type SavedProject = {
  projectName: string
  pageBlocks: PageBlock[]
  selectedId: string
  themeMode?: ThemeMode
}

type ThemeMode = 'dark' | 'light'

const STORAGE_KEY = 'website-creator.project.v1'
const APP_VERSION = 'MVP 0.99'

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

const blockLibrary: Array<{ type: BlockType; label: string; text: string }> = [
  { type: 'hero', label: 'Hero Section', text: 'A bold hero section with heading, subtext, and CTA.' },
  { type: 'features', label: 'Features Grid', text: 'Showcase three key product features with icons.' },
  { type: 'testimonials', label: 'Testimonials', text: 'Social proof from happy customers.' },
  { type: 'cta', label: 'CTA Banner', text: 'Final call-to-action section before footer.' },
  { type: 'footer', label: 'Footer', text: 'Footer links, contact details, and copyright.' },
]

function makeBlock(type: BlockType): PageBlock {
  const info = blockLibrary.find((b) => b.type === type)!
  return {
    id: `block_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    type,
    title: info.label,
    text: info.text,
    backgroundColor: '#0f172a',
    textColor: '#e2e8f0',
    paddingY: 16,
    textAlign: 'left',
    headingScale: 1,
    bodyScale: 1,
  }
}

function App() {
  const [deviceMode, setDeviceMode] = useState<DeviceMode>('desktop')
  const [themeMode, setThemeMode] = useState<ThemeMode>('dark')
  const [saveStatus, setSaveStatus] = useState('')
  const [projectName, setProjectName] = useState('My Website')
  const [pageBlocks, setPageBlocks] = useState<PageBlock[]>(() => {
    const starter = makeBlock('hero')
    return [starter]
  })
  const [selectedId, setSelectedId] = useState<string>(() => pageBlocks[0]?.id ?? '')

  const selectedBlock = pageBlocks.find((b) => b.id === selectedId) ?? null
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const importFileInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return
      const parsed = JSON.parse(raw) as SavedProject
      if (!Array.isArray(parsed.pageBlocks)) return
      setProjectName(parsed.projectName || 'My Website')
      setPageBlocks(parsed.pageBlocks)
      setSelectedId(parsed.selectedId || parsed.pageBlocks[0]?.id || '')
      setThemeMode(parsed.themeMode === 'light' ? 'light' : 'dark')
      setSaveStatus('Loaded saved project')
    } catch {
      setSaveStatus('Could not load saved project')
    }
  }, [])

  useEffect(() => {
    if (!pageBlocks.length) return
    const payload: SavedProject = { projectName, pageBlocks, selectedId, themeMode }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  }, [projectName, pageBlocks, selectedId, themeMode])

  function saveNow() {
    const payload: SavedProject = { projectName, pageBlocks, selectedId, themeMode }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    setSaveStatus(`Saved at ${new Date().toLocaleTimeString()}`)
  }

  function resetProject() {
    const starter = makeBlock('hero')
    setPageBlocks([starter])
    setSelectedId(starter.id)
    setSaveStatus('Project reset')
  }

  function resetProjectWithConfirm() {
    const ok = window.confirm('Reset project to a single starter section? This clears current sections.')
    if (!ok) return
    resetProject()
  }

  function exportProjectJson() {
    const payload: SavedProject = { projectName, pageBlocks, selectedId, themeMode }
    const json = JSON.stringify(payload, null, 2)
    navigator.clipboard.writeText(json)
      .then(() => setSaveStatus('Project JSON copied to clipboard'))
      .catch(() => setSaveStatus('Copy failed: clipboard permission blocked'))
  }

  function downloadProjectJson() {
    const payload: SavedProject = { projectName, pageBlocks, selectedId, themeMode }
    const json = JSON.stringify(payload, null, 2)
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    const safeName = (projectName || 'website-project')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^a-zA-Z0-9-_]/g, '')
      .toLowerCase() || 'website-project'
    a.href = url
    a.download = `${safeName}.website-creator.json`
    a.click()
    URL.revokeObjectURL(url)
    setSaveStatus('Project JSON downloaded')
  }

  function importProjectJson() {
    const raw = window.prompt('Paste Website Creator project JSON')
    if (!raw) return

    try {
      const parsed = JSON.parse(raw) as SavedProject
      if (!Array.isArray(parsed.pageBlocks)) throw new Error('Invalid format')
      setProjectName(parsed.projectName || 'My Website')
      setPageBlocks(parsed.pageBlocks)
      setSelectedId(parsed.selectedId || parsed.pageBlocks[0]?.id || '')
      setThemeMode(parsed.themeMode === 'light' ? 'light' : 'dark')
      setSaveStatus(`Project JSON imported (${parsed.pageBlocks.length} sections)`)
    } catch {
      setSaveStatus('Import failed: invalid JSON format')
    }
  }

  async function importProjectJsonFile(file: File) {
    try {
      const raw = await file.text()
      const parsed = JSON.parse(raw) as SavedProject
      if (!Array.isArray(parsed.pageBlocks)) throw new Error('Invalid format')
      setProjectName(parsed.projectName || 'My Website')
      setPageBlocks(parsed.pageBlocks)
      setSelectedId(parsed.selectedId || parsed.pageBlocks[0]?.id || '')
      setThemeMode(parsed.themeMode === 'light' ? 'light' : 'dark')
      setSaveStatus(`Imported ${file.name} (${parsed.pageBlocks.length} sections)`)
    } catch {
      setSaveStatus('Import file failed: invalid JSON format')
    }
  }

  function exportStaticHtml() {
    const safeProjectName = escapeHtml(projectName || 'Website Creator Export')
    const sections = pageBlocks.map((block) => {
      const bg = block.backgroundColor || '#0f172a'
      const text = block.textColor || '#e2e8f0'
      return `
      <section class="block" style="background:${bg};color:${text};padding-top:${block.paddingY ?? 16}px;padding-bottom:${block.paddingY ?? 16}px;text-align:${block.textAlign ?? 'left'}">
        <p class="pill">${escapeHtml(block.type.toUpperCase())}</p>
        <h2 style="font-size:${(block.headingScale ?? 1) * 1.8}rem">${escapeHtml(block.title)}</h2>
        <p style="font-size:${(block.bodyScale ?? 1) * 1}rem">${escapeHtml(block.text)}</p>
      </section>`
    }).join('\n')

    const html = `<!doctype html>
<html lang="en">
<head>
  <!-- Generated by Website Creator ${APP_VERSION} -->
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeProjectName}</title>
  <style>
    body { margin:0; font-family: Inter, system-ui, sans-serif; background:#0b1020; color:#e2e8f0; }
    main { max-width: 1100px; margin: 0 auto; padding: 24px; display:grid; gap:14px; }
    .block { border-radius:12px; padding:16px; border:1px solid rgba(148,163,184,0.35); }
    .pill { display:inline-block; font-size:12px; border-radius:999px; padding:4px 9px; background:#1d4ed8; color:#fff; }
    h2 { margin: 10px 0 6px; font-size: clamp(22px, 3vw, 34px); }
    p { margin: 0; line-height:1.5; }
  </style>
</head>
<body>
  <main>
    <h1 style="margin:0 0 8px;font-size:clamp(28px,4vw,42px)">${safeProjectName}</h1>
    ${sections}
  </main>
</body>
</html>`

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    const safeName = (projectName || 'website-export')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^a-zA-Z0-9-_]/g, '')
      .toLowerCase() || 'website-export'
    a.href = url
    a.download = `${safeName}.html`
    a.click()
    URL.revokeObjectURL(url)
    setSaveStatus(`Exported ${safeName}.html (${pageBlocks.length} sections)`)
  }

  function updateSelectedBlock(patch: Partial<Pick<PageBlock, 'title' | 'text' | 'backgroundColor' | 'textColor' | 'paddingY' | 'textAlign' | 'headingScale' | 'bodyScale'>>) {
    if (!selectedBlock) return
    setPageBlocks((prev) => prev.map((block) => (
      block.id === selectedBlock.id
        ? { ...block, ...patch }
        : block
    )))
  }

  const canvasClass = useMemo(() => {
    if (deviceMode === 'tablet') return 'canvas-frame canvas-tablet'
    if (deviceMode === 'mobile') return 'canvas-frame canvas-mobile'
    return 'canvas-frame canvas-desktop'
  }, [deviceMode])

  function addBlock(type: BlockType) {
    const block = makeBlock(type)
    setPageBlocks((prev) => [...prev, block])
    setSelectedId(block.id)
  }

  function removeSelectedBlock() {
    if (!selectedBlock) return
    setPageBlocks((prev) => {
      const next = prev.filter((b) => b.id !== selectedBlock.id)
      setSelectedId(next[0]?.id ?? '')
      return next
    })
  }

  function moveSelectedBlock(direction: 'up' | 'down') {
    if (!selectedBlock) return
    setPageBlocks((prev) => {
      const index = prev.findIndex((b) => b.id === selectedBlock.id)
      if (index < 0) return prev

      const targetIndex = direction === 'up' ? index - 1 : index + 1
      if (targetIndex < 0 || targetIndex >= prev.length) return prev

      const next = [...prev]
      const [item] = next.splice(index, 1)
      next.splice(targetIndex, 0, item)
      return next
    })
  }

  function moveBlockById(fromId: string, toId: string) {
    if (fromId === toId) return
    setPageBlocks((prev) => {
      const fromIndex = prev.findIndex((b) => b.id === fromId)
      const toIndex = prev.findIndex((b) => b.id === toId)
      if (fromIndex < 0 || toIndex < 0) return prev

      const next = [...prev]
      const [item] = next.splice(fromIndex, 1)
      next.splice(toIndex, 0, item)
      return next
    })
  }

  function duplicateSelectedBlock() {
    if (!selectedBlock) return
    const copy: PageBlock = {
      ...selectedBlock,
      id: `block_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      title: `${selectedBlock.title} Copy`,
    }
    setPageBlocks((prev) => {
      const index = prev.findIndex((b) => b.id === selectedBlock.id)
      if (index < 0) return [...prev, copy]
      const next = [...prev]
      next.splice(index + 1, 0, copy)
      return next
    })
    setSelectedId(copy.id)
  }

  function applyTemplate(kind: 'landing' | 'portfolio') {
    const sequence: BlockType[] = kind === 'landing'
      ? ['hero', 'features', 'testimonials', 'cta', 'footer']
      : ['hero', 'features', 'cta', 'footer']

    const blocks = sequence.map((type) => makeBlock(type))
    setPageBlocks(blocks)
    setSelectedId(blocks[0]?.id ?? '')
    setSaveStatus(`Applied ${kind} template (${blocks.length} sections)`)
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const key = event.key.toLowerCase()
      const meta = event.metaKey || event.ctrlKey
      const target = event.target as HTMLElement | null
      const tag = target?.tagName?.toLowerCase()
      const editing = tag === 'input' || tag === 'textarea' || target?.isContentEditable

      if (editing && (event.altKey || (meta && key !== 's'))) {
        return
      }

      if (meta && event.shiftKey && key === 's') {
        event.preventDefault()
        downloadProjectJson()
      }

      if (meta && key === 's') {
        event.preventDefault()
        saveNow()
      }

      if (meta && key === 'd') {
        event.preventDefault()
        duplicateSelectedBlock()
      }

      if (meta && key === 'e') {
        event.preventDefault()
        exportStaticHtml()
      }

      if (meta && key === 'i') {
        event.preventDefault()
        importFileInputRef.current?.click()
      }

      if (event.altKey && key === 'r') {
        event.preventDefault()
        resetProjectWithConfirm()
      }

      if (event.altKey && key === '1') {
        event.preventDefault()
        setDeviceMode('desktop')
      }

      if (event.altKey && key === '2') {
        event.preventDefault()
        setDeviceMode('tablet')
      }

      if (event.altKey && key === '3') {
        event.preventDefault()
        setDeviceMode('mobile')
      }

      if (event.altKey && key === '0') {
        event.preventDefault()
        setThemeMode((prev) => (prev === 'dark' ? 'light' : 'dark'))
      }

      if (event.altKey && key === 'n') {
        event.preventDefault()
        addBlock('hero')
      }

      if (event.altKey && key === 'l') {
        event.preventDefault()
        applyTemplate('landing')
      }

      if (event.altKey && key === 'p') {
        event.preventDefault()
        applyTemplate('portfolio')
      }

      if (event.altKey && key === 'f') {
        event.preventDefault()
        if (!selectedBlock) return
        const titleInput = document.querySelector<HTMLInputElement>('.right-panel .property-group input')
        titleInput?.focus()
        titleInput?.select()
      }

      if (event.altKey && key === 'b') {
        event.preventDefault()
        if (!selectedBlock) return
        const bodyTextarea = document.querySelector<HTMLTextAreaElement>('.right-panel .property-group textarea')
        bodyTextarea?.focus()
        bodyTextarea?.select()
      }

      if (event.altKey && key === 'm') {
        event.preventDefault()
        const nameInput = document.querySelector<HTMLInputElement>('.project-name-input')
        nameInput?.focus()
        nameInput?.select()
      }

      if (key === 'delete' || key === 'backspace') {
        if (!editing) {
          event.preventDefault()
          removeSelectedBlock()
        }
      }

      if (event.altKey && key === 'arrowup') {
        event.preventDefault()
        moveSelectedBlock('up')
      }

      if (event.altKey && key === 'arrowdown') {
        event.preventDefault()
        moveSelectedBlock('down')
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selectedId, pageBlocks])

  return (
    <div className={`editor-root theme-${themeMode}`}>
      <header className="editor-header">
        <div>
          <h1>Website Creator</h1>
          <p>WYSIWYG Builder (foundation) • {APP_VERSION}</p>
          <input
            className="project-name-input"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            placeholder="Project name"
            maxLength={80}
            aria-label="Project name"
            aria-keyshortcuts="Alt+M"
          />
          <p className="project-meta" aria-live="polite">Sections: {pageBlocks.length}</p>
        </div>
        <div className="header-controls">
          <div className="mode-switcher" role="tablist" aria-label="Preview mode">
            <button className={deviceMode === 'desktop' ? 'active' : ''} onClick={() => setDeviceMode('desktop')} aria-label="Switch to desktop preview">Desktop</button>
            <button className={deviceMode === 'tablet' ? 'active' : ''} onClick={() => setDeviceMode('tablet')} aria-label="Switch to tablet preview">Tablet</button>
            <button className={deviceMode === 'mobile' ? 'active' : ''} onClick={() => setDeviceMode('mobile')} aria-label="Switch to mobile preview">Mobile</button>
          </div>
          <div className="mode-switcher" role="tablist" aria-label="Theme mode">
            <button className={themeMode === 'dark' ? 'active' : ''} onClick={() => setThemeMode('dark')} aria-label="Switch to dark theme">Dark</button>
            <button className={themeMode === 'light' ? 'active' : ''} onClick={() => setThemeMode('light')} aria-label="Switch to light theme">Light</button>
          </div>
          <div className="project-actions">
            <button className="secondary-btn" onClick={saveNow} title="Save project (Ctrl/Cmd+S)" aria-label="Save project" aria-keyshortcuts="Control+S Meta+S">Save</button>
            <button className="secondary-btn" onClick={exportProjectJson} title="Copy backup JSON to clipboard" aria-label="Copy backup JSON">Backup JSON</button>
            <button className="secondary-btn" onClick={downloadProjectJson} title="Download JSON backup (Ctrl/Cmd+Shift+S)" aria-label="Download JSON backup" aria-keyshortcuts="Control+Shift+S Meta+Shift+S">Download JSON</button>
            <button className="secondary-btn" onClick={importProjectJson} title="Paste JSON to restore project" aria-label="Restore project from pasted JSON">Restore JSON</button>
            <button className="secondary-btn" onClick={() => importFileInputRef.current?.click()} title="Import project from .json file (Ctrl/Cmd+I)" aria-label="Import project from JSON file" aria-keyshortcuts="Control+I Meta+I">Import File</button>
            <input
              ref={importFileInputRef}
              type="file"
              accept="application/json,.json"
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) {
                  if (!file.name.toLowerCase().endsWith('.json')) {
                    setSaveStatus('Import file failed: please select a .json file')
                  } else {
                    void importProjectJsonFile(file)
                  }
                }
                e.currentTarget.value = ''
              }}
            />
            <button className="secondary-btn" onClick={exportStaticHtml} title="Export website as static HTML (Ctrl/Cmd+E)" aria-label="Export website HTML" aria-keyshortcuts="Control+E Meta+E">Export Website</button>
            <button className="secondary-btn" onClick={resetProjectWithConfirm} title="Reset project with confirmation (Alt+R)" aria-label="Reset project" aria-keyshortcuts="Alt+R">Reset</button>
          </div>
          <p className="save-status" role="status" aria-live="polite">{saveStatus || `Shortcuts: Ctrl/Cmd+S save, Ctrl/Cmd+Shift+S download JSON, Ctrl/Cmd+D duplicate, Ctrl/Cmd+E export, Ctrl/Cmd+I import, Alt+M project name, Alt+N add hero, Alt+L landing template, Alt+P portfolio template, Alt+F focus title, Alt+B focus body, Alt+1/2/3 preview, Alt+0 theme toggle, Alt+R reset, Alt+↑/↓ move, Delete remove • Name ${projectName.length}/80`}</p>
        </div>
      </header>

      <main className="editor-main">
        <aside className="panel left-panel">
          <h2>Blocks</h2>
          <ul className="block-list">
            {blockLibrary.map((block) => (
              <li key={block.type}>
                <button
                  onClick={() => addBlock(block.type)}
                  aria-label={`Add ${block.label}`}
                  aria-keyshortcuts={block.type === 'hero' ? 'Alt+N' : undefined}
                >
                  + {block.label}
                </button>
              </li>
            ))}
          </ul>
          <h2 className="subhead">Templates</h2>
          <div className="template-actions">
            <button className="secondary-btn" onClick={() => applyTemplate('landing')} aria-label="Apply landing page template" aria-keyshortcuts="Alt+L">Apply Landing Page</button>
            <button className="secondary-btn" onClick={() => applyTemplate('portfolio')} aria-label="Apply portfolio template" aria-keyshortcuts="Alt+P">Apply Portfolio</button>
          </div>
        </aside>

        <section className="canvas-shell">
          <div className={canvasClass}>
            <div className={`mock-page mock-page-${themeMode}`}>
              {pageBlocks.length === 0 && (
                <div className="empty-state">
                  <strong>Start here:</strong>
                  <ol>
                    <li>Add a block from the left panel, or apply a template.</li>
                    <li>Select a section on canvas to edit text and styles.</li>
                    <li>Use Export HTML when you’re ready to publish.</li>
                  </ol>
                </div>
              )}
              {pageBlocks.map((block) => (
                <section
                  key={block.id}
                  className={`mock-block ${selectedId === block.id ? 'selected' : ''} ${draggingId === block.id ? 'dragging' : ''}`}
                  draggable
                  role="button"
                  tabIndex={0}
                  aria-label={`Select ${block.type} section: ${block.title}`}
                  aria-pressed={selectedId === block.id}
                  onDragStart={() => setDraggingId(block.id)}
                  onDragEnd={() => setDraggingId(null)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (!draggingId) return
                    moveBlockById(draggingId, block.id)
                    setSelectedId(draggingId)
                    setDraggingId(null)
                    setSaveStatus('Reordered sections via drag and drop')
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setSelectedId(block.id)
                    }
                  }}
                  onClick={() => setSelectedId(block.id)}
                  style={{
                    backgroundColor: block.backgroundColor || '#0f172a',
                    color: block.textColor || '#e2e8f0',
                    paddingTop: `${block.paddingY ?? 16}px`,
                    paddingBottom: `${block.paddingY ?? 16}px`,
                    textAlign: block.textAlign ?? 'left',
                  }}
                >
                  <p className="pill">{block.type.toUpperCase()}</p>
                  <h2 style={{ fontSize: `${(block.headingScale ?? 1) * 1.8}rem` }}>{block.title}</h2>
                  <p style={{ fontSize: `${(block.bodyScale ?? 1) * 1}rem` }}>{block.text}</p>
                </section>
              ))}
            </div>
          </div>
        </section>

        <aside className="panel right-panel">
          <h2>Properties</h2>
          <div className="property-group">
            <label>Section Title</label>
            <input
              value={selectedBlock?.title ?? ''}
              onChange={(e) => updateSelectedBlock({ title: e.target.value })}
              placeholder="Select a section"
              disabled={!selectedBlock}
              aria-label="Section title"
              aria-keyshortcuts="Alt+F"
            />
          </div>
          <div className="property-group">
            <label>Section Body</label>
            <textarea
              value={selectedBlock?.text ?? ''}
              onChange={(e) => updateSelectedBlock({ text: e.target.value })}
              placeholder="Select a section"
              rows={4}
              disabled={!selectedBlock}
              aria-label="Section body"
              aria-keyshortcuts="Alt+B"
            />
          </div>
          <div className="property-group">
            <label>Background Color</label>
            <input
              type="color"
              value={selectedBlock?.backgroundColor ?? '#0f172a'}
              onChange={(e) => updateSelectedBlock({ backgroundColor: e.target.value })}
              disabled={!selectedBlock}
              aria-label="Section background color"
            />
          </div>
          <div className="property-group">
            <label>Text Color</label>
            <input
              type="color"
              value={selectedBlock?.textColor ?? '#e2e8f0'}
              onChange={(e) => updateSelectedBlock({ textColor: e.target.value })}
              disabled={!selectedBlock}
              aria-label="Section text color"
            />
          </div>
          <div className="property-group">
            <label>Vertical Padding ({selectedBlock?.paddingY ?? 16}px)</label>
            <input
              type="range"
              min={8}
              max={80}
              step={2}
              value={selectedBlock?.paddingY ?? 16}
              onChange={(e) => updateSelectedBlock({ paddingY: Number(e.target.value) })}
              disabled={!selectedBlock}
              aria-label="Section vertical padding"
            />
          </div>
          <div className="property-group">
            <label>Text Align</label>
            <div className="row-actions">
              <button className="secondary-btn" disabled={!selectedBlock} onClick={() => updateSelectedBlock({ textAlign: 'left' })} aria-label="Align section text left">Left</button>
              <button className="secondary-btn" disabled={!selectedBlock} onClick={() => updateSelectedBlock({ textAlign: 'center' })} aria-label="Align section text center">Center</button>
            </div>
            <button className="secondary-btn full-width" disabled={!selectedBlock} onClick={() => updateSelectedBlock({ textAlign: 'right' })} aria-label="Align section text right">Right</button>
          </div>
          <div className="property-group">
            <label>Heading Size ({(selectedBlock?.headingScale ?? 1).toFixed(1)}x)</label>
            <input
              type="range"
              min={0.8}
              max={1.8}
              step={0.1}
              value={selectedBlock?.headingScale ?? 1}
              onChange={(e) => updateSelectedBlock({ headingScale: Number(e.target.value) })}
              disabled={!selectedBlock}
              aria-label="Section heading size"
            />
          </div>
          <div className="property-group">
            <label>Body Size ({(selectedBlock?.bodyScale ?? 1).toFixed(1)}x)</label>
            <input
              type="range"
              min={0.8}
              max={1.6}
              step={0.1}
              value={selectedBlock?.bodyScale ?? 1}
              onChange={(e) => updateSelectedBlock({ bodyScale: Number(e.target.value) })}
              disabled={!selectedBlock}
              aria-label="Section body size"
            />
          </div>
          <div className="property-group">
            <label>Section Type</label>
            <input readOnly value={selectedBlock?.type ?? 'None'} aria-label="Selected section type" />
          </div>
          <div className="property-group">
            <label>Section Count</label>
            <input readOnly value={String(pageBlocks.length)} aria-label="Total section count" />
          </div>
          <div className="row-actions">
            <button className="secondary-btn" disabled={!selectedBlock} onClick={() => moveSelectedBlock('up')} aria-label="Move selected section up">Move Up</button>
            <button className="secondary-btn" disabled={!selectedBlock} onClick={() => moveSelectedBlock('down')} aria-label="Move selected section down">Move Down</button>
          </div>
          <button className="secondary-btn full-width" disabled={!selectedBlock} onClick={duplicateSelectedBlock} aria-label="Duplicate selected section">Duplicate Selected</button>
          <button className="danger-btn" disabled={!selectedBlock} onClick={removeSelectedBlock} aria-label="Remove selected section">Remove Selected</button>
        </aside>
      </main>
    </div>
  )
}

export default App
